'use client';

import { useState } from 'react';
import { Box, Stack } from '@mui/material';
import { useTripSettlementSummary } from '@/features/settlement/hooks/useTripSettlement';
import { useTripContext } from '../../context/TripContext';
import OverviewActions from './OverviewActions';
import TripRecapMetrics from './TripRecapMetrics';
import TripSettlementReminder from './TripSettlementReminder';
import { PAGE_SPACING } from '@/base/theme/layout';
import type { Trip } from '../../types';
import TripWorkspaceLinks from './TripWorkspaceLinks';
import TripItineraryPreview from './TripItineraryPreview';
import TripBudgetCard from './TripBudgetCard';
import TripBudgetProgress from './TripBudgetProgress';
import TemplateLibrary from '@/features/plan-template/components/TemplateLibrary';
import TripPlaceSuggestions from './TripPlaceSuggestions';
import { getTripTiming } from '../../utils/trip-timing';
import ActiveTripBanner from './ActiveTripBanner';
import TripCountdown from './TripCountdown';

interface OverviewDetailsProps { trip: Trip; now: Date | null }

const OverviewDetails = ({ trip, now }: OverviewDetailsProps) => {
  const [planRevision, setPlanRevision] = useState(0);
  const phase = now ? getTripTiming(trip, now).phase : null;
  const completed = trip.status === 'COMPLETED' || phase === 'completed';
  const { openCreateTrip } = useTripContext();
  const settlement = useTripSettlementSummary({ tripId: trip.id, enabled: completed });
  const summary = completed && !settlement.error && !settlement.isStale ? settlement.summary : null;
  const outstanding = summary?.suggestedSettlements.reduce((sum, item) => sum + Number(item.amount), 0) ?? 0;
  const showUpcoming = !['COMPLETED', 'CANCELLED', 'DELETED'].includes(trip.status)
    && phase !== 'completed' && phase !== 'cancelled';
  return <Stack useFlexGap sx={{ width: '100%', minWidth: 0, gap: 'inherit' }}>
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: { xs: 1.5, lg: PAGE_SPACING.md }, minWidth: 0 }}>
      <Box sx={{ flex: { lg: '3 1 0' }, minWidth: 0 }}>
        <ActiveTripBanner trip={trip} completed={completed} notice={<TripCountdown trip={trip} now={now} />}
          footer={completed ? <TripRecapMetrics trip={trip} summary={summary} /> : <TripBudgetProgress trip={trip} enabled={Boolean(now)} />} />
      </Box>
      <Stack useFlexGap sx={{ flex: { lg: '2 1 0' }, minWidth: 0, gap: PAGE_SPACING }}>
        <TripWorkspaceLinks tripId={trip.id} />
        {completed && (summary && outstanding > 0
          ? <TripSettlementReminder trip={trip} summary={summary} outstanding={outstanding} />
          : <TripBudgetCard trip={trip}
              pendingRecap={!settlement.error && settlement.isStale} />)}
      </Stack>
    </Box>
    {showUpcoming && <TripItineraryPreview key={`itinerary-${trip.id}-${planRevision}`} trip={trip} now={now} />}
    {now && !completed && <TripPlaceSuggestions key={trip.id} trip={trip} onActivityAdded={() => setPlanRevision(value => value + 1)} />}
    {completed && <OverviewActions onCreateTrip={openCreateTrip} />}
    <TemplateLibrary compact />
  </Stack>;
};
export default OverviewDetails;
