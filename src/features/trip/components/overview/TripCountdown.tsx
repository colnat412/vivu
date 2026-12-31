'use client';

import { Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import { getTripTiming } from '../../utils/trip-timing';
import type { Trip } from '../../types';

interface TripCountdownProps {
  trip: Trip;
  now: Date | null;
}

export function useTripCountdownLabel(trip: Trip, now: Date | null) {
  const t = useTranslations('overview.countdown');
  if (!now) return undefined;
  const timing = getTripTiming(trip, now);
  if (timing.phase === 'unknown') return undefined;
  if (timing.phase === 'upcoming') return t('upcoming', { count: timing.count });
  if (timing.phase === 'active') {
    return t(timing.count === 1 ? 'lastDay' : 'remaining', { count: timing.count });
  }
  return t(timing.phase);
}

const TripCountdown = ({ trip, now }: TripCountdownProps) => {
  const t = useTranslations('overview.header');
  const fullLabel = useTripCountdownLabel(trip, now);
  const timing = now && getTripTiming(trip, now);
  const label = timing?.phase === 'completed' ? t('completed')
    : timing?.phase === 'upcoming' || (timing?.phase === 'active' && timing.count > 1) ? t('daysLeft', { count: timing.count })
    : fullLabel;
  if (!label) return null;
  return (
    <Typography
      component="span" title={fullLabel}
      sx={{
        display: 'inline-block', px: 1.25, py: 0.625, borderRadius: 'var(--app-radius-pill)',
        bgcolor: 'common.white', fontSize: 12, lineHeight: 1.4,
        fontWeight: 700,
        color: timing?.phase === 'completed' ? '#39465e' : '#1246b5',
        overflowWrap: 'anywhere',
      }}
    >
      {label}
    </Typography>
  );
};

export default TripCountdown;
