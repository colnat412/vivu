'use client';

import { Box, Divider, IconButton, Link, Stack, Tooltip, Typography } from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import AppDialog from '@/base/components/ui/AppDialog';
import { compactTouchTarget } from '@/base/theme/interactions';
import { useTranslations } from 'next-intl';
import { useEffect, useState, type ReactNode } from 'react';
import { planPlacePhotos, type PhotoPlace, type PlacePhoto } from '../utils/place-photos';

// Keep only the last public highlight lookup for the short hop from Overview to Explore.
let recentHighlights: { key: string; photos: PlacePhoto[]; expires: number } | undefined;

function getRecentHighlightPhotos(key: string) {
  if (recentHighlights?.key === key && recentHighlights.expires > Date.now()) return recentHighlights.photos;
}

function usePhotoLookup(places: PhotoPlace[], destination: string, highlights = false) {
  const { ready, missing } = planPlacePhotos(places, destination, highlights);
  const district = highlights ? destination.split(',')[0].trim().slice(0, 100) : undefined;
  const key = missing.size ? JSON.stringify({ district, groups: [...missing] }) : '';
  const [result, setResult] = useState<{ key: string; photos: PlacePhoto[]; done: boolean }>();
  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    const cached = highlights ? getRecentHighlightPhotos(key) : undefined;
    const timer = setTimeout(async () => {
      if (cached) {
        setResult({ key, photos: cached, done: true });
        return;
      }
      const { groups, district }: {
        groups: [string, { title: string; id: string }[]][];
        district?: string;
      } = JSON.parse(key);
      const photos: PlacePhoto[] = [];
      for (const [destination, group] of groups) {
        const titles = [...new Set(group.map(place => place.title))];
        for (let i = 0; i < titles.length; i += 20) {
          try {
            const response = await fetch('/api/maps/photos', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              signal: controller.signal, body: JSON.stringify({ titles: titles.slice(i, i + 20), destination, district }),
            });
            if (!response.ok) continue;
            const batch: Omit<PlacePhoto, 'id'>[] = await response.json();
            if (controller.signal.aborted) return;
            for (const item of batch) {
              for (const place of group) {
                if (place.title === item.title) photos.push({ ...item, id: place.id });
              }
            }
            setResult({ key, photos: [...photos], done: false });
          } catch {
            if (controller.signal.aborted) return;
            // A failed batch should not prevent later cards from loading.
          }
        }
      }
      if (controller.signal.aborted) return;
      if (highlights && photos.length) {
        recentHighlights = { key, photos, expires: Date.now() + 5 * 60_000 };
      }
      setResult({ key, photos, done: true });
    }, cached ? 0 : 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [key, highlights]);
  if (result?.key === key) ready.push(...result.photos);
  return { photos: ready, pending: !!key && (result?.key !== key || !result.done) };
}

export function usePlacePhotos(places: PhotoPlace[], destination: string, highlights = false) {
  return usePhotoLookup(places, destination, highlights).photos;
}

// Pending images stay mounted without taking space in the carousel or grid.
export function usePlaceGallery<T extends PhotoPlace>(
  places: T[], destination: string, highlights: boolean, limit = Infinity,
) {
  const { photos, pending } = usePhotoLookup(places, destination, highlights);
  const [states, setStates] = useState<Record<string, 'ready' | 'failed'>>({});
  const cards = [];
  for (const place of places) {
    const photo = photos.find(item => item.id === place.id);
    if (!photo) continue;
    const key = JSON.stringify([place.id, photo.src, photo.fallbackSrc]);
    if (states[key] === 'failed') continue;
    const report = (state: 'ready' | 'failed') => setStates(current =>
      current[key] === state ? current : { ...current, [key]: state });
    cards.push({
      key, place, photo, ready: states[key] === 'ready',
      onReady: () => report('ready'), onUnavailable: () => report('failed'),
    });
    if (cards.length >= limit) break;
  }
  const visible = cards.filter(card => card.ready);
  return { cards, visible, loading: pending || cards.length !== visible.length };
}

export function PhotoCredits({ photos }: { photos: PlacePhoto[] }) {
  const t = useTranslations('overview.places');
  const [open, setOpen] = useState(false);
  if (!photos.length) return null;
  return (
    <>
      <Tooltip title={t('credits')}>
        <IconButton data-liquid-skip type="button" aria-label={t('credits')} aria-haspopup="dialog"
          aria-expanded={open} onClick={() => setOpen(true)}
          sx={{ ...compactTouchTarget, width: 44, height: 24, p: 0, color: 'text.secondary', flexShrink: 0 }}>
          <InfoOutlinedIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Tooltip>
      <AppDialog open={open} onClose={() => setOpen(false)} title={t('credits')}
        surface="liquid" mobilePresentation="sheet" titleAlign="left" headerNavigation="close" maxWidth="xs">
        <Typography variant="caption" color="text.secondary">{t('photoDisplay')}</Typography>
        <Stack divider={<Divider />} data-liquid-list="photo-credits">
          {photos.map(photo => (
            <Stack key={photo.id} direction="row" spacing={1.5} sx={{ py: 1.25, alignItems: 'center' }}>
              <PlaceThumbnail photo={photo} />
              <Stack sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                <Link href={photo.source} variant="body2" sx={{ fontWeight: 600 }} underline="hover"
                  target="_blank" rel="noreferrer">{photo.title}</Link>
                <Typography variant="caption" color="text.secondary">
                  {photo.author} · <Link href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</Link>
                </Typography>
              </Stack>
            </Stack>
          ))}
        </Stack>
      </AppDialog>
    </>
  );
}

interface Props {
  src?: string;
  photo?: PlacePhoto;
  size?: 'wide' | 'cover';
  children?: ReactNode;
  onReady?: () => void;
  onUnavailable?: () => void;
}

export default function PlaceThumbnail({ src, photo, size, children, onReady, onUnavailable }: Props) {
  const [failed, setFailed] = useState<string[]>([]);
  const image = [photo?.src ?? src, photo?.fallbackSrc].find(url => url && !failed.includes(url));
  return (
    <Box aria-hidden sx={size === 'cover' ? { position: 'absolute', inset: 0, pointerEvents: 'none' } : {
      width: size === 'wide' ? '100%' : 56, height: size === 'wide' ? 88 : 56, flexShrink: 0,
      display: 'grid', placeItems: 'center', overflow: 'hidden',
      color: 'primary.main', bgcolor: 'action.hover', borderRadius: 'var(--app-radius-control)',
    }}>
      {image ? (
        <Box component="img" key={image} src={image} alt="" loading={onReady ? 'eager' : 'lazy'} decoding="async"
          onLoad={onReady} referrerPolicy="no-referrer"
          onError={() => {
            if (!photo?.fallbackSrc || image === photo.fallbackSrc) onUnavailable?.();
            setFailed(previous => [...previous, image]);
          }} sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', minHeight: 0 }} />
      ) : children}
    </Box>
  );
}
