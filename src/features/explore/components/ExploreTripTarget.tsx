"use client";

import { Box } from "@mui/material";
import AppTripSwitcher from "@/base/components/layout/AppTripSwitcher";
import { useCurrentTime } from "@/base/hooks";
import { useTripCountdownLabel } from "@/features/trip/components/overview/TripCountdown";
import type { Trip } from "@/features/trip/types";

interface Props {
  trip: Trip;
  onChange: (trip: Trip) => void;
}

export default function ExploreTripTarget({ trip, onChange }: Props) {
  const now = useCurrentTime();
  const description = useTripCountdownLabel(trip, now);

  return (
    <Box sx={{ width: "100%", minWidth: 0, flexShrink: 0, px: 1.5, pb: 1 }}>
      <AppTripSwitcher compact description={description}
        selection={{ trip, onSelect: next => {
          if (String(next.id) !== String(trip.id)) onChange(next);
        } }} />
    </Box>
  );
}
