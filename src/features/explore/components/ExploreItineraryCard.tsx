"use client";

import { Box, Typography } from "@mui/material";
import RouteRoundedIcon from "@mui/icons-material/RouteRounded";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import { useTranslations } from "next-intl";
import { DEFAULT_TRAVEL_IMAGE } from "@/base/constants/media";
import type { ExploreItinerary } from "../types";
import { TemplateSaveButton } from "@/features/plan-template/components/TemplateSaveControls";
import ExploreItineraryCategories from "./ExploreItineraryCategories";
import ExploreCard from "./ExploreCard";

interface Props {
  trip: ExploreItinerary;
  selected: boolean;
  featured?: boolean;
  onChoose: (trip: ExploreItinerary) => void;
}

export default function ExploreItineraryCard({ trip, selected, featured, onChoose }: Props) {
  const t = useTranslations("explore");
  const duration = t("duration", { days: trip.durationDays, nights: Math.max(0, trip.durationDays - 1) });
  return (
    <ExploreCard featured={featured} title={trip.title} src={trip.coverUrl || DEFAULT_TRAVEL_IMAGE} fallback={<RouteRoundedIcon />}
      label={[t("viewItinerary"), trip.title, duration, trip.destination].filter(Boolean).join(" · ")}
      subtitle={trip.destination} selected={selected} onChoose={() => onChoose(trip)}
      action={<TemplateSaveButton id={trip.id} iconOnly onImage showCount hideZeroCount likeCount={trip.likeCount} />}
      metadata={
        <Typography component="span" variant="caption" sx={{ mt: 0.5, display: "flex", alignItems: "center",
          gap: 0.5, color: featured ? "inherit" : "text.secondary", flexWrap: "wrap", fontWeight: 600 }}>
          <CalendarTodayOutlinedIcon sx={{ fontSize: 14 }} />
          {duration}
          {trip.sourceType === "ADMIN" && <Box component="span" sx={{ color: featured ? "inherit" : "primary.main" }}>· {t("recommended")}</Box>}
        </Typography>
      }>
      {!!trip.categories?.length && <ExploreItineraryCategories categories={trip.categories} />}
    </ExploreCard>
  );
}
