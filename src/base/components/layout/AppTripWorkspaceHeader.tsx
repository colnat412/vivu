'use client';

import { Box } from '@mui/material';
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded';
import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { useTripContext } from '@/features/trip/context/TripContext';
import { useTripSummary } from './useTripSummary';
import AppTripSwitcher from './AppTripSwitcher';
import { TRIP_WORKSPACE_ITEMS } from './navigation/trip-workspace';
import AppBackButton from '../ui/AppBackButton';
import AppButton from '../ui/AppButton';

/** Shared trip context below the brand row; workspace tabs remain in the page layout. */
const AppTripWorkspaceHeader = () => {
  const t = useTranslations('navigation');
  const pathname = usePathname();
  const { activeTrip, openMembers } = useTripContext();
  const summary = useTripSummary(activeTrip);

  return (
    <Box data-trip-heading sx={{ display: 'grid', gridTemplateColumns: '44px minmax(0, 1fr)', alignItems: 'center', gap: 0.75 }}>
      <AppBackButton href="/trips" label={t('allTrips')} />
      <AppTripSwitcher compact
        description={summary}
        navigateOnSelect={!TRIP_WORKSPACE_ITEMS.some(item => item.href === pathname)}
        actions={activeTrip ? <AppButton intent="text" size="small" startIcon={<PeopleOutlineRoundedIcon />}
          onClick={() => openMembers(false)} sx={{ minHeight: 44 }}>
          {t('members')}
        </AppButton> : undefined} />
    </Box>
  );
};
export default AppTripWorkspaceHeader;
