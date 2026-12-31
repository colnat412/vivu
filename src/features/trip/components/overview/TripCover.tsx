'use client';

import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import { formatDate, formatDateRange } from '@/base/utils';
import type { Trip } from '../../types';
import { getTripCoverUrl } from '../../utils/trip-cover';
import TripWeatherText from './TripWeatherText';

interface Props {
  trip: Trip;
  completed: boolean;
  notice?: ReactNode;
  actions?: ReactNode;
}

export default function TripCover({ trip, completed, notice, actions }: Props) {
  const { startDate, endDate } = trip;
  const dates = startDate === endDate ? formatDate(startDate)
    : startDate && endDate && startDate.slice(0, 4) === endDate.slice(0, 4)
      ? `${formatDate(startDate, 'DD/MM')} – ${formatDate(endDate)}`
      : formatDateRange(startDate, endDate);
  const shade = completed ? 'linear-gradient(#000a, #000a)'
    : 'linear-gradient(180deg, rgba(4,15,32,.2), rgba(4,15,32,.1) 24%, rgba(4,15,32,.8) 100%)';

  return <Stack sx={{
    justifyContent: 'space-between', gap: 1.5, minHeight: completed ? { xs: 140, md: 160 } : { xs: 176, md: 204 },
    px: { xs: 2, sm: 2.5 }, pt: 1, pb: 2, color: 'common.white', bgcolor: 'primary.dark',
    backgroundImage: `${shade}, url(${JSON.stringify(getTripCoverUrl(trip))})`,
    backgroundSize: 'cover', backgroundPosition: 'center',
  }}>
    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
      <Box sx={{ minWidth: 0 }}>{notice}</Box>
      {actions}
    </Stack>
    <Stack spacing={0.75} sx={{ textShadow: '0 1px 4px rgba(0,0,0,.4)' }}>
      <Typography component="h1" sx={{
        fontFamily: 'var(--font-display)', fontSize: { xs: 20, sm: 22, lg: 24 },
        fontWeight: 700, lineHeight: 1.15, color: 'inherit', overflowWrap: 'anywhere',
      }}>{trip.name}</Typography>
      {!completed && <Stack direction="row" sx={{ alignItems: 'flex-end', gap: 1 }}>
        <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
          {trip.destination && <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <LocationOnOutlinedIcon sx={{ fontSize: 16 }} />
            <Typography noWrap title={trip.destination} sx={{ fontSize: 13, fontWeight: 600 }}>{trip.destination}</Typography>
          </Stack>}
          {dates && <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <CalendarTodayOutlinedIcon sx={{ fontSize: 16 }} />
            <Typography sx={{ fontSize: 12, fontWeight: 600 }}>{dates}</Typography>
          </Stack>}
        </Stack>
        <TripWeatherText trip={trip} onCover />
      </Stack>}
    </Stack>
  </Stack>;
}
