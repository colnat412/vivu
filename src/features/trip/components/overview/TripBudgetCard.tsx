'use client';

import { Box, Stack, Typography } from '@mui/material';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import PieChartOutlineRoundedIcon from '@mui/icons-material/PieChartOutlineRounded';
import { useTranslations } from 'next-intl';
import { AppCard, AppLoadingState } from '@/base/components/ui';
import AppLink from '@/base/components/ui/AppLink';
import type { Trip } from '../../types';

interface TripBudgetCardProps {
  trip: Trip;
  pendingRecap?: boolean;
}

const TripBudgetCard = ({ trip, pendingRecap = false }: TripBudgetCardProps) => {
  const t = useTranslations('overview');
  if (pendingRecap) return <Box sx={{ minHeight: 56 }}><AppLoadingState local /></Box>;
  return <AppCard component="section" interactive sx={{
    width: '100%', minWidth: 0, p: { xs: 0, sm: 0 }, borderRadius: 'var(--app-radius-card)', border: 0, boxShadow: 'none',
  }}>
    <Box component={AppLink} href={`/expenses?tripId=${encodeURIComponent(String(trip.id))}`}
      title={t('manageBudget')} sx={{
        display: 'flex', alignItems: 'center', gap: 1.5, px: 1.75, py: 1.5,
        minWidth: 0, color: 'text.primary', textAlign: 'start',
        borderRadius: 'inherit',
        '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
      }}>
      <Box aria-hidden sx={theme => ({
        display: 'grid', placeItems: 'center', width: 44, height: 44, flexShrink: 0, borderRadius: '15px',
        color: theme.palette.mode === 'dark' ? 'info.light' : 'info.dark',
        bgcolor: `color-mix(in srgb, ${theme.palette.info.main} 11%, transparent)`,
      })}>
        <PieChartOutlineRoundedIcon />
      </Box>
      <Stack spacing={0.25} sx={{ flex: 1, minWidth: 0 }}>
        <Typography component="h2" sx={{ fontSize: 14, fontWeight: 600 }}>{t('budgetDisplay.recap')}</Typography>
        <Typography sx={{ fontSize: 12, color: 'text.secondary', overflowWrap: 'anywhere' }}>
          {t('budgetDisplay.recapDescription')}
        </Typography>
      </Stack>
      <ChevronRightRoundedIcon aria-hidden sx={{ fontSize: 18, color: 'text.secondary' }} />
    </Box>
  </AppCard>;
};

export default TripBudgetCard;
