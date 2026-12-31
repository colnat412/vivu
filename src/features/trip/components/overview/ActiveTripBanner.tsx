'use client';

import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { useTranslations } from 'next-intl';

import { AppAvatarStack } from '@/base/components/ui';
import AppLink from '@/base/components/ui/AppLink';
import { useTripContext } from '../../context/TripContext';
import { useActiveTripMembers } from '../../hooks/useTripMembers';
import type { Trip } from '../../types';
import TripCover from './TripCover';
import TripTicketDivider from './TripTicketDivider';

interface ActiveTripBannerProps {
  trip: Trip;
  completed: boolean;
  notice?: ReactNode;
  footer: ReactNode;
}

const ActiveTripBanner = ({
  trip,
  completed,
  notice,
  footer,
}: ActiveTripBannerProps) => {
  const tMembers = useTranslations('members');
  const tWorkspace = useTranslations('tripWorkspace');
  const { openMembers, isMembersOpen } = useTripContext();
  const { activeMembers, isLoading, isStale, error } = useActiveTripMembers({
    tripId: trip.id,
    enabled: !isMembersOpen,
  });

  return (
    <Box
      component="section"
      aria-label={trip.name}
      sx={{
        width: '100%',
        borderRadius: 'var(--app-radius-panel)',
        flexShrink: 0,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box
        component={AppLink}
        href={`/plan?tripId=${encodeURIComponent(String(trip.id))}`}
        aria-label={`${tWorkspace('plan')}: ${trip.name}`}
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          borderRadius: 'inherit',
          '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -3 },
        }}
      />
      <TripCover trip={trip} completed={completed} notice={notice} actions={
        <Box sx={{ position: 'relative', zIndex: 2 }}>
          <AppAvatarStack
            items={!isStale && !error ? activeMembers : []}
            loading={isLoading || (isStale && !error)}
            label={error || isStale ? tMembers('dialogTitle') : tMembers('viewMembers', { count: activeMembers.length })}
            onClick={() => openMembers(false)}
          />
        </Box>
      } />
      <TripTicketDivider />
      {footer}
    </Box>
  );
};

export default ActiveTripBanner;
