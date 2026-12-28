'use client';

import { Box } from '@mui/material';
import { useTranslations } from 'next-intl';
import AppLoadingIndicator from '@/base/components/ui/AppLoadingIndicator';
import { PULL_REFRESH_THRESHOLD } from '@/base/hooks/use-pull-to-refresh';

interface AppPullToRefreshIndicatorProps {
  distance: number;
  ready: boolean;
  refreshing: boolean;
}

export default function AppPullToRefreshIndicator({ distance, ready, refreshing }: AppPullToRefreshIndicatorProps) {
  const t = useTranslations('pullToRefresh');
  return (
    <Box aria-hidden={distance === 0} sx={{
      height: distance, flexShrink: 0, overflow: 'hidden',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      transition: distance === 0 || refreshing ? 'height 180ms ease' : 'none',
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    }}>
      {distance > 0 && (
        <AppLoadingIndicator
          aria-label={t(refreshing ? 'refreshing' : ready ? 'release' : 'pull')}
          sx={{
            color: ready || refreshing ? 'primary.main' : 'text.secondary',
            ...(!refreshing && {
              transform: `rotate(${distance / PULL_REFRESH_THRESHOLD}turn)`,
              '& > svg': { animation: 'none' },
              '@media (prefers-reduced-motion: reduce)': { transform: 'none' },
            }),
          }}
        />
      )}
    </Box>
  );
}
