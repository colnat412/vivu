"use client";

import { Box, Stack, Typography } from "@mui/material";
import { useTranslations } from "next-intl";
import { AppButton, AppLoadingState } from "@/base/components/ui";
import { TemplateSaveProvider } from "@/features/plan-template/components/TemplateSaveControls";
import type { ExploreItinerary } from "../types";
import type useExplorePlaces from "../hooks/useExplorePlaces";
import ExploreItineraryCard from "./ExploreItineraryCard";

interface PublishedTripPickerProps {
  model: ReturnType<typeof useExplorePlaces>;
  onChoose: (trip: ExploreItinerary) => void;
}

export default function PublishedTripPicker({ model, onChoose }: PublishedTripPickerProps) {
  const t = useTranslations("explore");
  const [first, ...rest] = model.items;
  return (
    <Stack spacing={1.5} useFlexGap sx={{ minWidth: 0, pt: 0.5 }}>
      {model.loading && <AppLoadingState local />}
      {model.query.error && <AppButton intent="secondary" onClick={() => void model.query.refetch()}>{t("retry")}</AppButton>}
      {!model.loading && !model.query.error && !first && <Typography variant="body2">{t("emptyPlans")}</Typography>}
      {first && <TemplateSaveProvider ids={model.items.map(trip => trip.id)}>
        <Box component="section" aria-label={t("itineraries")} sx={{ display: "grid", gap: 2,
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: rest.length ? "minmax(0, 2fr) minmax(0, 3fr)" : "minmax(0, 1fr)" } }}>
          <ExploreItineraryCard trip={first} featured selected={model.selectedId === first.id} onChoose={onChoose} />
          {!!rest.length && <Box sx={{ minWidth: 0 }}>
            <Typography component="h2" variant="subtitle2" sx={{ mb: 1, fontWeight: 700 }}>{t("moreItineraries")}</Typography>
            <Stack direction="row" spacing={1.5} useFlexGap sx={{ overflowX: "auto", scrollSnapType: "x proximity",
              overscrollBehaviorX: "contain", py: 0.5, minWidth: 0,
              scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" },
              "& > article:only-child": { width: "100%", "--explore-cover-ratio": "5 / 2" },
              "& > article": { width: { xs: "calc((100% - 12px) / 2)", sm: 185 }, flexShrink: 0, scrollSnapAlign: "start" } }}>
              {rest.map(trip => <ExploreItineraryCard key={trip.id} trip={trip} selected={model.selectedId === trip.id} onChoose={onChoose} />)}
            </Stack>
          </Box>}
        </Box>
      </TemplateSaveProvider>}
      {model.query.hasNextPage && <AppButton intent="secondary" disabled={model.query.isFetchingNextPage}
        onClick={() => void model.query.fetchNextPage()}>{t("loadMore")}</AppButton>}
    </Stack>
  );
}
