import { useTranslations } from 'next-intl';
import { formatCompactDateRange } from '@/base/utils/date';
import { useActiveTripMembers } from '@/features/trip/hooks/useTripMembers';
import type { Trip } from '@/features/trip/types';

export function useTripSummary(trip?: Trip | null) {
  const t = useTranslations('navigation');
  const { activeMembers, isLoading, isStale, error } = useActiveTripMembers({ tripId: trip?.id });
  if (!trip) return undefined;
  const members = isLoading || isStale || error
    ? t('members')
    : t('membersCount', { count: activeMembers.length });
  return [formatCompactDateRange(trip.startDate, trip.endDate), members].filter(Boolean).join(' • ');
}
