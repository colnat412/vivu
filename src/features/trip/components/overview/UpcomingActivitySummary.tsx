'use client';

import { Stack, Typography } from '@mui/material';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import { useLocale, useTranslations } from 'next-intl';
import { formatDate, parseDate } from '@/base/utils';
import { tonalSurface } from '@/base/theme/surfaces';
import type { PlanActivity } from '@/features/plan/types';

interface UpcomingActivitySummaryProps { activity: PlanActivity; date: string }

export default function UpcomingActivitySummary({ activity, date }: UpcomingActivitySummaryProps) {
  const t = useTranslations('overview.nextActivity');
  const locale = useLocale();
  const day = parseDate(date);
  const time = [activity.startTime, activity.endTime].filter(Boolean).map(value => value!.slice(0, 5)).join(' – ');

  return (
    <Stack direction="row" spacing={1.5} sx={{ minWidth: 0, alignItems: 'center' }}>
      {day && <Stack component="time" dateTime={date} title={formatDate(date)} sx={theme => ({
        ...tonalSurface(theme, 10), alignItems: 'center', justifyContent: 'center',
        minWidth: 52, minHeight: 62, px: 0.75, borderRadius: '15px', flexShrink: 0,
      })}>
        <Typography component="span" sx={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>
          {day.toLocaleDateString(locale, { month: 'short' })}
        </Typography>
        <Typography component="span" sx={{ fontSize: 22, fontWeight: 700, lineHeight: 1.15 }}>
          {String(day.getDate()).padStart(2, '0')}
        </Typography>
      </Stack>}
      <Stack spacing={0.375} sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: 'primary.main' }}>
          <AccessTimeRoundedIcon sx={{ fontSize: 15 }} />
          <Typography sx={{ fontSize: 12, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
            {activity.startTime ? time : t('unscheduled')}
          </Typography>
        </Stack>
        <Typography title={activity.title} sx={{ fontSize: 14, fontWeight: 700, lineHeight: 1.4,
          overflowWrap: 'anywhere', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {activity.title}
        </Typography>
        {activity.location && <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: 'text.secondary' }}>
          <LocationOnOutlinedIcon sx={{ fontSize: 15 }} />
          <Typography noWrap title={activity.location} sx={{ fontSize: 12 }}>{activity.location}</Typography>
        </Stack>}
      </Stack>
    </Stack>
  );
}
