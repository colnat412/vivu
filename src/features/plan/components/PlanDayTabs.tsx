'use client';

import { useEffect, useRef, type UIEvent } from 'react';
import { selectedSurface } from '@/base/theme/surfaces';

import { Box, ButtonBase, Typography } from '@mui/material';
import AppSegmentedControl from '@/base/components/ui/AppSegmentedControl';
import { SEGMENTED_GAP, SEGMENTED_PADDING } from '@/base/theme/segmented-control';
import { useLocale, useTranslations } from 'next-intl';
import { parseDate } from '@/base/utils';
import WeatherConditionIcon from '@/features/trip/components/overview/WeatherConditionIcon';
import type { TripWeather } from '@/features/trip/types/weather';
import type { PlanDay } from '../types';

export interface PlanDayTabsProps {
  days: Pick<PlanDay, 'id' | 'dayNumber' | 'planDate' | 'totalActivities'>[];
  selectedDayId: string;
  forecast?: TripWeather['forecast'];
  currency?: string;
  variant?: 'default' | 'segmented';
  onSelectDay: (dayId: string) => void;
}

const stripSx = {
  width: '100%', minWidth: 0, overflowX: 'auto', overscrollBehaviorX: 'contain', py: 0.5,
  touchAction: 'manipulation',
  '&::-webkit-scrollbar': { height: 4 },
  '&&:not([data-scrolling])': {
    scrollbarColor: 'transparent transparent',
    '&::-webkit-scrollbar-thumb': { background: 'transparent' },
  },
} as const;

const PlanDayTabs = ({
  days,
  forecast,
  selectedDayId,
  onSelectDay,
  variant = 'default',
}: PlanDayTabsProps) => {
  const hideTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(hideTimer.current), []);
  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const strip = event.currentTarget;
    strip.dataset.scrolling = 'true';
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => strip.removeAttribute('data-scrolling'), 600);
  };
  const t = useTranslations('plan');
  const weather = useTranslations('weather');
  const dateLabel = new Intl.DateTimeFormat(useLocale(), { month: 'short', day: 'numeric' });
  const options = days.map((day) => {
    const date = parseDate(day.planDate);
    const daily = forecast?.days.find(item => item.date === day.planDate?.slice(0, 10));
    return {
      icon: daily && daily.condition !== 'UNKNOWN' ? (
        <WeatherConditionIcon condition={daily.condition}
          titleAccess={`${weather(`conditions.${daily.condition}`)}, ${Math.round(daily.meanTempC)}°C`}
          sx={{ fontSize: 17, flexShrink: 0, color: 'inherit' }} />
      ) : undefined,
      value: String(day.id),
      label: date
        ? `${t(`shortWeekdays.${date.getDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6}`)}, ${dateLabel.format(date)}`
        : t('dayTab', { day: day.dayNumber }),
    };
  });

  if (variant === 'segmented') {
    return (
      <Box onScroll={onScroll} sx={stripSx}>
        <AppSegmentedControl
          label={t('chooseDay')}
          options={options}
          value={String(selectedDayId)}
          onChange={onSelectDay}
          sx={{ minWidth: options.length * 116 + Math.max(0, options.length - 1) * SEGMENTED_GAP + SEGMENTED_PADDING * 2 }}
          buttonSx={{ '& .MuiTypography-root': { fontSize: 13 } }}
        />
      </Box>
    );
  }

  return (
    <Box
      role="group"
      onScroll={onScroll}
      data-liquid-region="days"
      aria-label={t('chooseDay')}
      sx={{
        ...stripSx,
        display: 'flex',
        gap: 0.75,
        scrollSnapType: 'x proximity',
      }}
    >
      {days.map((day, index) => {
        const isSelected = String(day.id) === String(selectedDayId);
        const label = options[index].label;
        return (
          <ButtonBase
            key={day.id}
            onClick={() => onSelectDay(String(day.id))}
            aria-pressed={isSelected}
            sx={(theme) => ({
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 0.5,
              py: 1,
              px: 1,
              borderRadius: 'var(--app-radius-control)',
              border: 1,
              borderColor: 'divider',
              bgcolor: 'background.paper',
              color: 'text.primary',
              minWidth: options[index].icon ? 134 : 116,
              flex: { xs: '1 0 104px', md: '0 0 auto' },
              minHeight: 44,
              scrollSnapAlign: 'start',
              '&:hover': {
                bgcolor: 'action.hover',
              },
              ...(isSelected && selectedSurface(theme)),
              '&.Mui-focusVisible': {
                outline: '2px solid',
                outlineColor: 'primary.main',
                outlineOffset: -3,
              },
            })}
          >
            {options[index].icon}
            <Typography
              component="span"
              sx={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'inherit',
                maxWidth: '100%',
                whiteSpace: 'nowrap',
              }}
            >
              {label}
            </Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
};

export default PlanDayTabs;
