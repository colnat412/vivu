'use client';

import { Box, Typography } from '@mui/material';
import { useLocale, useTranslations } from 'next-intl';
import { formatCompactCurrency, formatCurrency } from '@/base/utils';
import useTripPlan from '@/features/plan/hooks/useTripPlan';
import type { TripSettlementSummary } from '@/features/settlement/types';
import type { Trip } from '../../types';
import { normalizePlace } from '../../data/place-cities';

interface Props { trip: Trip; summary: TripSettlementSummary | null }

export default function TripRecapMetrics({ trip, summary }: Props) {
  const t = useTranslations('overview.header');
  const locale = useLocale();
  const { plan, isStale, error } = useTripPlan({ tripId: trip.id });
  const activities = !error && !isStale && plan ? plan.days.flatMap(day => day.activities ?? []) : null;
  const places = new Set(activities?.map(activity => normalizePlace(activity.location ?? '')
    || (activity.pin ? `${activity.pin.latitude},${activity.pin.longitude}` : '')).filter(Boolean));
  const spent = summary && (summary.currency === 'VND' && locale.startsWith('vi')
    ? new Intl.NumberFormat(locale, { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: 1 })
        .format(summary.totalExpenses)
    : formatCompactCurrency(summary.totalExpenses, summary.currency, locale));
  const metrics = [
    { label: t('spent'), value: spent, title: summary ? formatCurrency(summary.totalExpenses, summary.currency, locale) : undefined },
    { label: t('places'), value: activities ? places.size : null },
    { label: t('photos'), value: activities?.filter(activity => activity.imageUrl).length },
  ];
  return <Box data-overview-trip-info sx={{
    bgcolor: 'background.paper', display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', pt: 0.25, pb: 1.5,
  }}>
    {metrics.map(({ label, value, title }, index) => <Box key={label} sx={{
      textAlign: 'center', px: 0.5, borderInlineStart: index ? '1px solid' : undefined, borderColor: 'divider',
    }}>
      <Typography title={title} sx={{ fontSize: 17, lineHeight: 1.4, fontWeight: 700, overflowWrap: 'anywhere' }}>{value ?? '—'}</Typography>
      <Typography sx={{ color: 'text.secondary', fontSize: 12 }}>{label}</Typography>
    </Box>)}
  </Box>;
}
