'use client';

import { Box, ButtonBase, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import AppSelectedIndicator from '@/base/components/ui/AppSelectedIndicator';
import AppEditIcon from '@/base/components/ui/AppEditIcon';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import { useTranslations } from 'next-intl';
import { AppActionMenu, AppCard } from '@/base/components/ui';
import { formatDateRange } from '@/base/utils';
import { calculateTripDays } from '../../utils/helper';
import { getTripCoverUrl } from '../../utils/trip-cover';
import type { TripCardItemProps } from './TripCardItem';

interface TripCompactCardProps extends TripCardItemProps {
  isOwner: boolean;
}

const TripCompactCard = ({ trip, isActive = false, isOwner, onSelect, onEdit, onDelete }: TripCompactCardProps) => {
  const t = useTranslations('myTrips');
  const durationDays = calculateTripDays(trip.startDate, trip.endDate);
  const coverUrl = getTripCoverUrl(trip);

  return (
    <AppCard
      variant="transparent"
      onClick={() => onSelect(trip)}
      sx={(theme) => ({
        display: { xs: 'block', sm: 'none' },
        p: 0,
        minWidth: 0,
        cursor: 'pointer',
        border: '1px solid',
        borderColor: 'divider',
        color: theme.palette.common.white,
        backgroundColor: theme.palette.common.black,
        backgroundImage: `linear-gradient(90deg, ${alpha(theme.palette.common.black, 0.8)} 0%, ${alpha(theme.palette.common.black, 0.65)} 50%, ${alpha(theme.palette.common.black, 0.2)} 100%), url(${JSON.stringify(coverUrl)})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        '@media (prefers-contrast: more)': {
          backgroundImage: 'none',
        },
        '@media (forced-colors: active)': {
          backgroundImage: 'none',
          backgroundColor: 'Canvas',
          color: 'CanvasText',
          borderColor: 'CanvasText',
        },
      })}
      contentSx={{ display: 'flex', alignItems: 'stretch', minWidth: 0 }}
    >
      <ButtonBase
        onClick={(event) => {
          event.stopPropagation();
          onSelect(trip);
        }}
        aria-label={`${t('viewTrip')}: ${trip.name}`}
        aria-pressed={isActive}
        sx={{
          display: 'flex', flexDirection: 'column', alignItems: 'stretch',
          justifyContent: 'center', gap: 0.5, flex: 1, minWidth: 0,
          minHeight: 120, p: 1.5, textAlign: 'left', color: 'inherit',
          '&.Mui-focusVisible': {
            outline: '2px solid', outlineColor: 'currentColor', outlineOffset: -3,
            borderRadius: 'var(--app-radius-card)',
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
          {isActive && <AppSelectedIndicator />}
          <Typography noWrap title={trip.name} sx={{ fontSize: '14px', fontWeight: 700, minWidth: 0, flex: 1 }}>
            {trip.name}
          </Typography>
        </Box>
        <Typography sx={{ fontSize: '11px', fontVariantNumeric: 'tabular-nums' }}>
          {formatDateRange(trip.startDate, trip.endDate)}
        </Typography>
        <Typography noWrap title={trip.destination} sx={{ fontSize: '12px' }}>
          {trip.destination || t('noDestination')}
        </Typography>
        {trip.description && (
          <Typography noWrap title={trip.description} sx={{ fontSize: '11px' }}>
            {trip.description}
          </Typography>
        )}
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>

          <Typography component="span" sx={{ fontSize: '11px' }}>
            {durationDays} {t('daysLabel')}{' '}
            {Math.max(1, durationDays - 1)} {t('nightsLabel')} · {trip.baseCurrency}
          </Typography>
        </Box>
      </ButtonBase>
      {isOwner && (onEdit || onDelete) && (
        <Box data-liquid-skip sx={{ display: 'flex', alignItems: 'flex-start', flexShrink: 0, p: 0.75 }}>
          <AppActionMenu
            sheetTitle={trip.name}
            minTouchTarget
            triggerIcon={
              <Box component="span" sx={(theme) => ({
                display: 'grid', placeItems: 'center', width: 32, height: 32, flexShrink: 0,
                borderRadius: 'var(--app-radius-control)',
                bgcolor: alpha(theme.palette.common.black, 0.32),
                backgroundImage: 'linear-gradient(145deg, rgb(255 255 255 / 18%), transparent 65%)',
                boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / 28%), 0 1px 4px rgb(0 0 0 / 12%)',
                WebkitBackdropFilter: 'blur(8px) saturate(135%)',
                backdropFilter: 'blur(8px) saturate(135%)',
                '@media (prefers-reduced-transparency: reduce)': {
                  bgcolor: theme.palette.grey[900], backgroundImage: 'none',
                },
              })}>
                <MoreVertRoundedIcon sx={{ fontSize: 18 }} />
              </Box>
            }
            triggerSx={(theme) => ({
              p: 0, borderRadius: 'var(--app-radius-control)',
              color: theme.palette.common.white,
              '&:hover, &[aria-expanded="true"]': {
                color: theme.palette.common.white, bgcolor: 'transparent',
                '& > .MuiBox-root': { bgcolor: alpha(theme.palette.common.black, 0.5) },
              },
              '&.Mui-focusVisible > .MuiBox-root': {
                outline: '2px solid currentColor', outlineOffset: 2,
              },
            })}
            ariaLabel={`${t('colActions')}: ${trip.name}`}
            items={[
              ...(onEdit ? [{ id: 'edit', label: t('edit'), icon: <AppEditIcon fontSize="small" />, onClick: () => onEdit(trip) }] : []),
              ...(onDelete ? [{ id: 'delete', label: t('delete'), icon: <DeleteOutlineRoundedIcon fontSize="small" />, danger: true, onClick: () => onDelete(trip) }] : []),
            ]}
          />
        </Box>
      )}
    </AppCard>
  );
};

export default TripCompactCard;
