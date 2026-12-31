'use client';

import { Box, Typography } from '@mui/material';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { useLocale, useTranslations } from 'next-intl';
import AppLink from '@/base/components/ui/AppLink';
import { formatCurrency } from '@/base/utils';
import type { TripSettlementSummary } from '@/features/settlement/types';
import { AppCard } from '@/base/components/ui';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import type { Trip } from '../../types';

interface Props { trip: Trip; summary: TripSettlementSummary; outstanding: number }

export default function TripSettlementReminder({ trip, summary, outstanding }: Props) {
  const tWorkspace = useTranslations('tripWorkspace');
  const t = useTranslations('overview.header');
  const locale = useLocale();
  const amount = summary.currency === 'VND' && locale.startsWith('vi')
    ? formatCurrency(outstanding, 'VND', locale, false) + 'đ'
    : formatCurrency(outstanding, summary.currency, locale);
  const people = new Set(summary.suggestedSettlements.flatMap(item => [item.fromUserId, item.toUserId])).size;
  const tripId = encodeURIComponent(String(trip.id));

  return <AppCard component="section" interactive sx={{ p: { xs: 0, sm: 0 }, borderRadius: 'var(--app-radius-control)' }}>
    <Box component={AppLink} href={`/settlement?tripId=${tripId}`} sx={{
      display: 'flex', alignItems: 'center', gap: 1, minHeight: 44, px: 1.5, py: 1,
      color: 'primary.main', minWidth: 0,
      '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
    }}>
      <PaymentsOutlinedIcon aria-hidden sx={{ fontSize: 24 }} />
      <Box sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
        <Typography sx={{ fontWeight: 700, fontSize: 13 }}>{t('outstanding', { amount })}</Typography>
        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{t('between', { count: people })}</Typography>
      </Box>
      <Typography sx={{ fontWeight: 700, fontSize: 13 }}>{tWorkspace('settlement')}</Typography>
      <ChevronRightRoundedIcon aria-hidden sx={{ fontSize: 18 }} />
    </Box>
  </AppCard>;
}
