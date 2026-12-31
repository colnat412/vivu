'use client';

import { alpha } from '@mui/material/styles';
import Link from '@/base/components/ui/AppLink';
import { Box, ButtonBase, Typography } from '@mui/material';
import { TRIP_WORKSPACE_ITEMS } from '@/base/components/layout/navigation/trip-workspace';
import { interactionTransition } from '@/base/theme/interactions';
import { useTranslations } from 'next-intl';

interface TripWorkspaceLinksProps { tripId: string | number }

const iconColors = {
  plan: 'primary',
  expenses: 'info',
  settlement: 'success',
  notes: 'warning',
} as const;

export default function TripWorkspaceLinks({ tripId }: TripWorkspaceLinksProps) {
  const t = useTranslations('tripWorkspace');
  return (
    <Box component="nav" aria-label={t('navigation')} sx={{
      display: 'grid', gridTemplateColumns: { xs: 'repeat(4, minmax(0, 1fr))', lg: 'repeat(2, minmax(0, 1fr))' },
      flexGrow: { lg: 1 }, gridAutoRows: '1fr',
      gap: { xs: 0.5, sm: 1 }, width: '100%', minWidth: 0,
    }}>
      {TRIP_WORKSPACE_ITEMS.map(item => (
        <ButtonBase key={item.href} component={Link}
          href={`${item.href}?tripId=${encodeURIComponent(String(tripId))}`}
          aria-label={t(item.labelKey)} disableRipple sx={theme => ({
            display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 0.875,
            bgcolor: { lg: 'background.paper' }, border: { lg: 1 }, borderColor: { lg: 'divider' },
            minWidth: 0, minHeight: 52, py: 0.5, px: 0.25,
            color: 'text.primary', borderRadius: 'var(--app-radius-control)',
            ...interactionTransition(theme, ['background-color']),
            '@media (hover: hover) and (pointer: fine)': { '&:hover': { bgcolor: 'action.hover' } },
            '&:active': { bgcolor: 'action.selected' },
            '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
          })}>
          <Box component="span" aria-hidden="true" sx={theme => ({
            display: 'grid', placeItems: 'center', width: 46, height: 46, borderRadius: '15px',
            color: theme.palette[iconColors[item.labelKey]][theme.palette.mode === 'dark' ? 'light' : 'dark'],
            bgcolor: alpha(theme.palette[iconColors[item.labelKey]].main, 0.11),
            '& .MuiSvgIcon-root': { fontSize: 23 },
            '@media (forced-colors: active)': { color: 'LinkText' },
          })}>
            {item.icon}
          </Box>
          <Typography component="span" noWrap sx={{ maxWidth: '100%', fontSize: { xs: 12, lg: 13 },
            fontWeight: 600, lineHeight: 1.35, textAlign: 'center' }}>
            {t(item.labelKey)}
          </Typography>
        </ButtonBase>
      ))}
    </Box>
  );
}
