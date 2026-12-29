'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Badge, Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import ChecklistRoundedIcon from '@mui/icons-material/ChecklistRounded';
import { useTranslations } from 'next-intl';
import { flushSync } from 'react-dom';
import { waitForMobileOverlayHistory } from '@/base/hooks/use-mobile-overlay-back';
import { useRouter } from 'next/navigation';
import { useAppNavigation } from '@/base/providers/AppNavigationProvider';
import useNotificationActions from '../hooks/useNotificationActions';
import {
  AppButton,
  AppDialog,
  AppEmptyState,
  AppErrorState,
  AppLoadingState,
} from '@/base/components/ui';
import { useTripContext } from '@/features/trip/context/TripContext';
import { useNotifications } from '../context/NotificationContext';
import useNotificationInbox from '../hooks/useNotificationInbox';
import type { NotificationItem } from '../types';
import NotificationNotice from './NotificationNotice';
import NotificationList from './NotificationList';
import AppSegmentedControl from '@/base/components/ui/AppSegmentedControl';
import { getNotificationDestination } from '../lib/notification-navigation';

interface NotificationInboxProps {
  onClose: () => void;
  initialId: string | null;
}

const NotificationInbox = ({
  onClose,
  initialId,
}: NotificationInboxProps) => {
  const notifications = useNotifications()!;
  const actions = useNotificationActions();
  const t = useTranslations('notification');
  const router = useRouter();
  const { navigate } = useAppNavigation();
  const { selectTrip, refetchTrips, refreshTripList } = useTripContext();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [pending, setPending] = useState(false);
  const [readingAll, setReadingAll] = useState(false);
  const [actionError, setActionError] = useState<
    'openError' | 'deleteError' | 'invitationError' | null
  >(null);
  const [notice, setNotice] = useState<NotificationItem | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const actionController = useRef(new AbortController());
  useEffect(() => {
    const controller = new AbortController();
    actionController.current = controller;
    return () => controller.abort();
  }, []);
  const page = useNotificationInbox(
    notifications.accountKey,
    unreadOnly,
    notifications.version,
  );
  const open = useCallback(
    async (target: NotificationItem | string) => {
      if (busy.current) return;
      busy.current = true;
      setPending(true);
      setActionError(null);
      const signal = actionController.current.signal;
      try {
        // Inbox rows already contain the authorized route. Push links only carry an ID.
        const id = typeof target === 'string' ? target : target.id;
        const item = typeof target !== 'string' && target.accessStatus === 'AVAILABLE' && target.tripId
          ? target
          : (await actions.getItem({ id, signal })).data;
        if (signal.aborted) return;
        if ((item.accessStatus && item.accessStatus !== 'AVAILABLE') || !item.tripId) {
          setNotice(item);
          await actions.markRead({ id, signal });
          await notifications.refresh();
          return;
        }

        const visitId = globalThis.crypto?.randomUUID?.() ?? String(Date.now());
        const destination = getNotificationDestination(item, visitId);
        if (!item.readAt) {
          // This write must outlive the inbox, whose own controller aborts on close.
          void actions.markRead({ id }).then(notifications.refresh).catch(() => undefined);
        }
        flushSync(() => onClose());
        // Let Back consume the mobile overlay entry before pushing the new route.
        await waitForMobileOverlayHistory();
        selectTrip(item.tripId);
        if (navigate) navigate(destination);
        else router.push(destination);
        // The visit key remounts destination queries. Only refresh membership here.
        void refreshTripList().catch(() => undefined);
      } catch {
        if (!signal.aborted) setActionError('openError');
      } finally {
        busy.current = false;
        if (!signal.aborted) setPending(false);
      }
    },
    [actions, navigate, notifications, onClose, refreshTripList, router, selectTrip],
  );
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  });
  useEffect(() => {
    if (!initialId) return;
    const timer = window.setTimeout(() => void openRef.current(initialId), 0);
    return () => clearTimeout(timer);
  }, [initialId]);
  const readAll = async () => {
    if (!page.through || notifications.count === 0 || busy.current) return;
    busy.current = true;
    setPending(true);
    setReadingAll(true);
    setActionError(null);
    const signal = actionController.current.signal;
    try {
      await actions.readAll({ through: page.through, signal });
      await notifications.refresh();
    } catch {
      if (!signal.aborted) setActionError('openError');
    } finally {
      busy.current = false;
      if (!signal.aborted) {
        setPending(false);
        setReadingAll(false);
      }
    }
  };
  const deleteNotification = async (id: string) => {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setActionError(null);
    const signal = actionController.current.signal;
    try {
      await actions.remove({ id, signal });
      // Refresh from the server so unread count and the current filter stay consistent.
      await notifications.refresh();
    } catch {
      if (!signal.aborted) setActionError('deleteError');
    } finally {
      busy.current = false;
      if (!signal.aborted) setPending(false);
    }
  };
  const respondToInvitation = async (id: string, accept: boolean) => {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setActionError(null);
    const signal = actionController.current.signal;
    try {
      const result = await actions.respond({ id, accept, signal });
      if (signal.aborted) return;
      page.updateItem(result.data);
      setNotice((previous) => (previous?.id === id ? result.data : previous));
      await Promise.all([notifications.refresh(), refetchTrips()]);
    } catch {
      if (!signal.aborted) {
        setActionError('invitationError');
        void page.reload();
        try {
          const latest = await actions.getItem({ id, signal });
          if (!signal.aborted) {
            page.updateItem(latest.data);
            setNotice((previous) =>
              previous?.id === id ? latest.data : previous,
            );
          }
        } catch {
          /* Keep the error and let the user retry if the connection failed. */
        }
      }
    } finally {
      busy.current = false;
      if (!signal.aborted) setPending(false);
    }
  };
  return (
    <>
      <AppDialog
        open
        onClose={onClose}
        title={t('title')}
        titleAlign="left"
        mobilePresentation="screen"
        surface="liquid"
        contentRef={contentRef}
        paperSx={{
          '& .MuiDialogTitle-root + .MuiDialogContent-root': { pt: 0 },
        }}
        headerActions={
          <Tooltip title={t('readAll')}>
            <Box component="span" sx={{ display: 'inline-flex' }}>
              <IconButton
                color="primary"
                aria-label={t('readAll')}
                aria-busy={readingAll || undefined}
                disabled={
                  pending ||
                  notifications.count === 0 ||
                  !page.through ||
                  page.items.length === 0
                }
                onClick={() => void readAll()}
                sx={{ width: 44, height: 44 }}
              >
                <ChecklistRoundedIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Box>
          </Tooltip>
        }
      >
        <Stack
          aria-busy={pending || undefined}
          sx={{ flex: '1 0 auto', minWidth: 0 }}
        >
          <Box sx={{
            position: 'sticky', top: 0, zIndex: 2, py: 0.5,
            bgcolor: { xs: 'background.paper', sm: 'transparent' },
          }}>
            <AppSegmentedControl
              value={unreadOnly ? 'unread' : 'all'}
              label={t('title')}
              disabled={pending}
              buttonSx={{ '& .MuiTypography-root': { fontSize: 13 } }}
              options={[
                { value: 'all', label: t('all') },
                {
                  value: 'unread',
                  label: (
                    <>
                      <Typography component="span" noWrap sx={{ fontWeight: unreadOnly ? 600 : 500 }}>
                        {t('unread')}
                      </Typography>
                      {notifications.count > 0 && (
                        <Badge
                          badgeContent={notifications.count}
                          max={99}
                          color="primary"
                          sx={{ '& .MuiBadge-badge': {
                            position: 'static', transform: 'none', ml: 0.25, px: 0.5,
                            minWidth: 16, height: 16, fontSize: 10, fontWeight: 600,
                            ...(unreadOnly && { bgcolor: 'primary.contrastText', color: 'primary.main' }),
                          } }}
                        />
                      )}
                    </>
                  ),
                },
              ]}
              onChange={(value) => {
                if (contentRef.current) contentRef.current.scrollTop = 0;
                setUnreadOnly(value === 'unread');
              }}
            />
          </Box>
          <Stack sx={{ flex: '1 0 auto', minWidth: 0, gap: 1.5 }}>
            {actionError && (
              <Typography role="alert" color="error">
                {t(actionError)}
              </Typography>
            )}
            {page.error ? (
              <AppErrorState compact onRetry={() => page.reload()} />
            ) : null}
            {page.loading && !page.items.length ? (
              <AppLoadingState local sx={{ minHeight: 200 }} />
            ) : null}
            {!page.loading && !page.error && !page.items.length && (
              <AppEmptyState title={t(unreadOnly ? 'allRead' : 'empty')} />
            )}
            <NotificationList
              items={page.items}
              disabled={pending}
              onOpen={(item) => void open(item)}
              onDelete={(id) => void deleteNotification(id)}
              onInvitationResponse={(id, accept) =>
                void respondToInvitation(id, accept)
              }
            />
            {page.nextCursor && (
              <AppButton
                intent="text"
                fullWidth
                disabled={page.loading || pending}
                onClick={() => {
                  if (page.nextCursor) void page.reload(page.nextCursor);
                }}
              >
                {t(page.loading ? 'loadingPrevious' : 'loadPrevious')}
              </AppButton>
            )}
          </Stack>
        </Stack>
      </AppDialog>
      <AppDialog
        open={Boolean(notice)}
        surface="liquid"
        onClose={() => setNotice(null)}
        title={t('title')}
      >
        {actionError === 'invitationError' && (
          <Typography role="alert" color="error">
            {t(actionError)}
          </Typography>
        )}
        {notice && (
          <NotificationNotice
            item={notice}
            disabled={pending}
            onInvitationResponse={(id, accept) =>
              void respondToInvitation(id, accept)
            }
          />
        )}
      </AppDialog>
    </>
  );
};
export default NotificationInbox;
