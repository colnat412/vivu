'use client';

import { Avatar, Box, ButtonBase, Stack, Typography } from '@mui/material';
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import HandshakeRoundedIcon from '@mui/icons-material/HandshakeRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import { useLocale, useTranslations } from 'next-intl';
import { formatNotificationSubject } from '../lib/notification-subject';
import { getNotificationRelativeTime } from '../lib/notification-time';
import { formatLocalDateTime } from '@/base/utils/date';
import type { NotificationItem, NotificationType } from '../types';
import useNotificationSwipe, { NOTIFICATION_SWIPE_WIDTH } from '../hooks/useNotificationSwipe';
import NotificationInvitationActions from './NotificationInvitationActions';
import { interactionTransition } from '@/base/theme/interactions';

// Static references reuse icons already used by the matching feature screens.
const NOTIFICATION_ICONS: Record<NotificationType, typeof PeopleOutlineRoundedIcon> = {
  MEMBER_INVITED: PeopleOutlineRoundedIcon,
  MEMBER_INVITATION_ACCEPTED: PeopleOutlineRoundedIcon,
  MEMBER_INVITATION_DECLINED: PeopleOutlineRoundedIcon,
  MEMBER_INVITATION_CANCELLED: PeopleOutlineRoundedIcon,
  MEMBER_ADDED: PeopleOutlineRoundedIcon,
  MEMBER_APPROVAL_REQUIRED: PeopleOutlineRoundedIcon,
  MEMBER_PENDING: PeopleOutlineRoundedIcon,
  MEMBER_APPROVED: PeopleOutlineRoundedIcon,
  MEMBER_ROLE_CHANGED: PeopleOutlineRoundedIcon,
  MEMBER_REMOVED: PeopleOutlineRoundedIcon,
  MEMBER_LEFT: PeopleOutlineRoundedIcon,
  EXPENSE_CREATED: ReceiptLongRoundedIcon,
  EXPENSE_UPDATED: ReceiptLongRoundedIcon,
  EXPENSE_DELETED: ReceiptLongRoundedIcon,
  SETTLEMENT_RECORDED: HandshakeRoundedIcon,
  SETTLEMENT_DELETED: HandshakeRoundedIcon,
  SETTLEMENT_CONFIRMATION_REQUIRED: HandshakeRoundedIcon,
  SETTLEMENT_UPDATED: HandshakeRoundedIcon,
  ACTIVITY_REMINDER: AccessTimeRoundedIcon,
  TRIP_REMINDER: CalendarTodayOutlinedIcon,
  TRIP_CANCELLED: CalendarTodayOutlinedIcon,
};

const hasSubjectTemplate = (type: NotificationType) =>
  type === 'MEMBER_ROLE_CHANGED' || type === 'ACTIVITY_REMINDER' ||
  type === 'EXPENSE_CREATED' || type === 'EXPENSE_UPDATED' || type === 'EXPENSE_DELETED' ||
  type === 'SETTLEMENT_RECORDED' || type === 'SETTLEMENT_DELETED' ||
  type === 'SETTLEMENT_CONFIRMATION_REQUIRED' || type === 'SETTLEMENT_UPDATED';

const avatarSize = 38;
const avatarGap = 10;
const textInset = avatarSize + avatarGap;

interface NotificationListItemProps {
  coverUrl?: string;
  item: NotificationItem;
  disabled: boolean;
  now?: Date | null;
  onOpen: (item: NotificationItem) => void;
  onDelete: (id: string) => void;
  onInvitationResponse?: (id: string, accept: boolean) => void;
}

const NotificationListItem = ({ item, coverUrl, disabled, now = null, onOpen, onDelete, onInvitationResponse }: NotificationListItemProps) => {
  const swipe = useNotificationSwipe(disabled);
  const t = useTranslations('notification');
  const locale = useLocale();
  const title = t(`types.${item.type}`);
  const subject = formatNotificationSubject(item, locale, role => t(`roles.${role}`));
  const summary = subject && hasSubjectTemplate(item.type)
    ? t.rich(`sentences.${item.type}`, { subject, strong: chunks => <strong>{chunks}</strong> })
    : title;
  const time = getNotificationRelativeTime(item.createdAt, now, locale, t('justNow'));
  const Icon = NOTIFICATION_ICONS[item.type];
  const unread = !item.readAt;
  const showInvitationActions = item.invitationStatus === 'PENDING' && Boolean(onInvitationResponse);

  const deleteItem = () => {
    swipe.close();
    onDelete(item.id);
  };

  return <Box role="listitem" sx={{
    display: 'grid', minWidth: 0, overflow: 'hidden', position: 'relative',
    '&:not(:last-child)::after': {
      content: '""', position: 'absolute', zIndex: 1, pointerEvents: 'none',
      bottom: 0, left: textInset + 16, right: 16, borderBottom: 1, borderColor: 'divider',
    },
  }}>
    <Stack sx={theme => ({
      gridArea: '1 / 1', zIndex: 1, minWidth: 0,
      bgcolor: unread ? `color-mix(in srgb, ${(theme.vars ?? theme).palette.primary.main} 5%, ${(theme.vars ?? theme).palette.background.paper})` : 'background.paper',
      transform: `translateX(${swipe.offset}px)`,
      ...interactionTransition(theme, ['transform']),
      ...(swipe.isDragging && { transition: 'none' }),
    })}>
      <ButtonBase {...swipe.handlers} disabled={disabled} onClick={() => onOpen(item)} sx={{
        flex: 1, minWidth: 0, minHeight: 70, px: 2, pt: 1.5, pb: showInvitationActions ? 0.5 : 1.5, gap: `${avatarGap}px`,
        touchAction: 'pan-y pinch-zoom', userSelect: 'none',
        textAlign: 'left', justifyContent: 'flex-start', alignItems: 'flex-start',
        '&:hover': { bgcolor: 'action.hover' },
        '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
      }}>
        <Avatar component="span" aria-hidden="true" alt="" src={coverUrl} sx={theme => {
          const palette = theme.vars?.palette ?? theme.palette;
          const color = item.type.startsWith('MEMBER_') ? palette.info.main
            : item.type.startsWith('EXPENSE_') || item.type.startsWith('SETTLEMENT_')
              ? palette.success.main : palette.primary.main;
          return {
            width: avatarSize, height: avatarSize, flexShrink: 0,
            color, backgroundColor: `color-mix(in srgb, ${color} 11%, ${palette.background.paper})`,
          };
        }}>
          <Icon sx={{ fontSize: 20 }} />
        </Avatar>
        <Stack component="span" spacing={0.5} sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
          <Typography component="span" variant="body2" color="text.primary" sx={{
            fontSize: 14, lineHeight: 1.45, fontWeight: unread ? 600 : 400,
            whiteSpace: 'normal', '& strong': { fontWeight: unread ? 700 : 600 },
          }}>
            {summary}
          </Typography>
          {(time || item.tripName) && (
            <Typography component="span" variant="caption" color="text.secondary">
              {time && <time dateTime={item.createdAt} title={formatLocalDateTime(item.createdAt)}>{time}</time>}
              {time && item.tripName && <Box component="span" aria-hidden="true" sx={{ mx: 0.75 }}>·</Box>}
              {item.tripName}
            </Typography>
          )}
        </Stack>
        {unread && <Box component="span" role="img" aria-label={t('unread')} sx={{
          width: 7, height: 7, mt: '7px', mr: 0.25, borderRadius: '50%', bgcolor: 'primary.main', flexShrink: 0,
        }} />}
      </ButtonBase>
      {showInvitationActions && <Box sx={{ pl: `${textInset + 16}px`, pr: 2, pb: 1 }}>
        <NotificationInvitationActions item={item} disabled={disabled} onRespond={onInvitationResponse} />
      </Box>}
    </Stack>
    <ButtonBase disabled={disabled || !swipe.isRevealed} tabIndex={swipe.isRevealed ? 0 : -1}
      aria-hidden={!swipe.isRevealed} aria-label={t('deleteLabel', { title })} onClick={deleteItem}
      sx={theme => ({ gridArea: '1 / 1', zIndex: 0, justifySelf: 'end', width: NOTIFICATION_SWIPE_WIDTH,
        minHeight: 44, bgcolor: 'error.main', color: 'error.contrastText',
        visibility: swipe.offset < 0 ? 'visible' : 'hidden',
        // Paint red only in the exposed area, including during snap animations.
        clipPath: `inset(0 0 0 ${Math.max(0, NOTIFICATION_SWIPE_WIDTH + swipe.offset)}px)`,
        ...interactionTransition(theme, ['clip-path']),
        ...(swipe.isDragging && { transition: 'none' }),
        '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -3 },
      })}>
      <Typography component="span" sx={{ fontSize: 13, fontWeight: 600 }}>{t('deleteAction')}</Typography>
    </ButtonBase>
  </Box>;
};
export default NotificationListItem;
