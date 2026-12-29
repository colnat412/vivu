import { getZonedDateTime, parseDate } from '@/base/utils/date';

export const getNotificationRelativeTime = (createdAt: string, now: Date | null, locale: string, justNow: string): string => {
  const date = parseDate(createdAt);
  if (!date) return '';
  if (!now) return getZonedDateTime(date).time;
  const minutes = Math.floor(Math.max(0, now.getTime() - date.getTime()) / 60_000);
  if (minutes === 0) return justNow;
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'always' });
  if (minutes < 60) return formatter.format(-minutes, 'minute');
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return formatter.format(-hours, 'hour');
  return formatter.format(-Math.floor(hours / 24), 'day');
};
