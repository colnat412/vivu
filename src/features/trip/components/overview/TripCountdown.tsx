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
  const label = useTripCountdownLabel(trip, now);
  if (!label) return null;
  return (
    <Typography
      sx={{
        fontSize: '14px',
        fontWeight: 700,
        color: 'inherit',
        overflowWrap: 'anywhere',
      }}
    >
      {label}
    </Typography>
  );
};

export default TripCountdown;
