'use client';

import { Box, Stack, Typography } from '@mui/material';
import { useLocale, useTranslations } from 'next-intl';
import { AppErrorState, AppLinearProgress, AppLoadingState } from '@/base/components/ui';
import AppLink from '@/base/components/ui/AppLink';
import { formatCurrency } from '@/base/utils';
import useTripBudgetSummary from '@/features/expense/hooks/useTripBudgetSummary';
import type { Trip } from '../../types';

export default function TripBudgetProgress({ trip, enabled }: { trip: Trip; enabled: boolean }) {
  const t = useTranslations('overview');
  const metrics = useTranslations('expense.metrics');
  const locale = useLocale();
  const { summary, isStale, error, refetch } = useTripBudgetSummary({ tripId: trip.id, enabled });
  const surface = { position: 'relative', zIndex: 2, bgcolor: 'background.paper', px: 2, pt: 0.25, pb: 1.75 };
  if (!enabled || error || isStale || !summary) {
    return <Box sx={{ ...surface, minHeight: 72 }}>
      {error || (enabled && !isStale && !summary)
        ? <AppErrorState status={error?.status} onRetry={() => refetch()} compact />
        : <AppLoadingState local />}
    </Box>;
  }

  const { actualSpent, totalBudget, remainingBudget, percentageUsed } = summary;
  const currency = summary.currency || trip.baseCurrency;
  const money = (amount: number) => currency === 'VND' && locale.startsWith('vi')
    ? formatCurrency(amount, currency, locale, false) + 'đ'
    : formatCurrency(amount, currency, locale);
  const hasBudget = totalBudget > 0;
  const over = remainingBudget < 0;
  const percent = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(percentageUsed);
  const barColor = over || percentageUsed >= 100 ? 'error.main' : percentageUsed >= 75 ? 'warning.main' : 'success.main';

  return <Box data-overview-trip-info component={AppLink} href={`/expenses?tripId=${encodeURIComponent(String(trip.id))}`}
    title={t('manageBudget')} sx={{
      ...surface, display: 'block', color: 'text.primary',
      '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -3 },
    }}>
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', columnGap: 1 }}>
      <Stack>
        <Typography variant="caption" color="text.secondary">{metrics('actualSpent')}</Typography>
        <Typography sx={{ fontWeight: 700, fontSize: 15, overflowWrap: 'anywhere' }}>{money(actualSpent)}</Typography>
      </Stack>
      <Stack sx={{ textAlign: 'end' }}>
        <Typography variant="caption" color="text.secondary">{t('budget')}</Typography>
        <Typography sx={{ fontWeight: 700, fontSize: hasBudget ? 15 : 13, overflowWrap: 'anywhere',
          color: hasBudget ? 'text.primary' : 'primary.main' }}>
          {hasBudget ? money(totalBudget) : metrics('setupBudget')}
        </Typography>
      </Stack>
    </Box>
    {hasBudget && <Stack spacing={0.75} sx={{ pt: 1 }}>
      <AppLinearProgress value={percentageUsed} height={7} barColor={barColor}
        aria-label={t('tripBudget')} aria-valuetext={metrics('percentOfBudget', { percent })} />
      <Stack direction="row" sx={{ alignItems: 'baseline', justifyContent: 'space-between', gap: 1 }}>
        <Typography sx={{ fontSize: 12, color: over ? 'error.main' : 'text.secondary', overflowWrap: 'anywhere' }}>
          {t(over ? 'overBudget' : 'remaining')} <strong>{money(Math.abs(remainingBudget))}</strong>
        </Typography>
        <Typography sx={{ fontSize: 12, fontWeight: 700, color: over ? 'error.main' : 'text.primary' }}>{percent}%</Typography>
      </Stack>
    </Stack>}
  </Box>;
}
