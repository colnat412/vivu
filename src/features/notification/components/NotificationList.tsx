'use client';

import { useMemo } from 'react';
import { Stack } from '@mui/material';
import useCurrentTime from '@/base/hooks/use-current-time';
import { safeHttpUrl } from '@/base/utils';
import { parseDate } from '@/base/utils/date';
import { useTripContext } from '@/features/trip/context/TripContext';
import type { NotificationItem } from '../types';
import NotificationListItem from './NotificationListItem';

interface NotificationListProps {
  items: NotificationItem[];
  disabled: boolean;
  onOpen: (item: NotificationItem) => void;
  onDelete: (id: string) => void;
  onInvitationResponse?: (id: string, accept: boolean) => void;
}

const NotificationList = ({ items, ...actions }: NotificationListProps) => {
  const now = useCurrentTime();
  const { trips } = useTripContext();
  const covers = useMemo(() => new Map(
    trips.map(trip => [String(trip.id), safeHttpUrl(trip.coverUrl)]),
  ), [trips]);
  const newestFirst = useMemo(() => [...items].sort((left, right) =>
    (parseDate(right.createdAt)?.getTime() ?? -Infinity) - (parseDate(left.createdAt)?.getTime() ?? -Infinity),
  ), [items]);

  if (!items.length) return null;
  return (
    <Stack role="list" data-liquid-list="notifications">
      {newestFirst.map(item => (
        <NotificationListItem
          key={item.id}
          item={item}
          now={now}
          coverUrl={item.tripId && (!item.accessStatus || item.accessStatus === 'AVAILABLE')
            ? covers.get(item.tripId) : undefined}
          {...actions}
        />
      ))}
    </Stack>
  );
};
export default NotificationList;
