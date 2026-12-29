"use client";

import Link from "next/link";
import { Box, IconButton, Stack, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { useTranslations } from "next-intl";
import { AppButton, AppEmptyState, AppLoadingState } from "@/base/components/ui";
import { CATEGORY_CONFIG, type ActivityCategory } from "@/base/constants";
import { categoryColors } from "@/base/theme/category-colors";
import { useOptionalUserContext } from "@/features/user/context/UserContext";
import { useOptionalTripContext } from "@/features/trip/context/TripContext";
import { displayPlaceTitle, photoPlace } from "@/features/trip/utils/place-photos";
import { PhotoCredits, usePlaceGallery } from "@/features/trip/components/PlaceThumbnail";
import type { MapPlacePrediction } from "@/base/types/maps";
import type { TemplatePlaceSeed } from "@/features/plan-template/components/AddTemplatePlaceDialog";
import type useExploreMapSearch from "../hooks/useExploreMapSearch";
import { PLACE_CATEGORIES, PLACE_ACTIVITY_CATEGORIES } from "../types";
import ExploreCard from "./ExploreCard";

interface Props {
  search: ReturnType<typeof useExploreMapSearch>;
  onChoose: (place: MapPlacePrediction, category: ActivityCategory) => void;
  onAdd: (place: TemplatePlaceSeed) => void;
}

export default function ExplorePlaceSuggestions({ search, onChoose, onAdd }: Props) {
  const t = useTranslations("explore");
  const account = useOptionalUserContext();
  const trip = useOptionalTripContext();
  const { category, destination, options, term, highlights, picks, filter } = search;
  const places = highlights ? picks : options.map(prediction => ({
    ...photoPlace(prediction),
    title: displayPlaceTitle(prediction.mainText || prediction.description),
    address: prediction.secondaryText || prediction.description,
    prediction,
  }));
  const gallery = usePlaceGallery(places, destination || term, highlights);
  const { cards, visible } = gallery;
  const count = highlights ? visible.length : places.length;
  const filterKey = PLACE_CATEGORIES.find(key => PLACE_ACTIVITY_CATEGORIES[key] === filter);
  const filterLabel = filterKey ? t(`categories.${filterKey}`) : t(highlights ? "highlights" : "all");
  const images = new Map(cards.map(card => [card.place.id, card]));
  const { icon, color, bg } = CATEGORY_CONFIG[category];
  const fallback = !highlights && (
    <Box component="span" aria-hidden sx={theme => ({
      position: "absolute", inset: 0, display: "grid", placeItems: "center",
      ...categoryColors(theme, color, bg),
      backgroundImage: "repeating-radial-gradient(ellipse at 0% 115%, transparent 0 12px, color-mix(in srgb, currentColor 7%, transparent) 13px 14px)",
    })}>
      {icon}
    </Box>
  );
  const add = (place: typeof places[number]) => (
    <IconButton color="primary" aria-label={t("addToCurrentPlan") + " · " + place.title}
      onClick={() => onAdd({ title: place.title, location: place.prediction.description || place.location || place.title,
        category, pin: place.prediction.coordinates })}
      sx={{ width: 44, height: 44, flexShrink: 0, "&:hover": { bgcolor: "transparent" } }}>
      <Box component="span" sx={{ display: "grid", placeItems: "center", width: 30, height: 30,
        borderRadius: "var(--app-radius-pill)", bgcolor: "background.paper", boxShadow: 1 }}>
        <AddRoundedIcon sx={{ fontSize: 19 }} />
      </Box>
    </IconButton>
  );

  if (account?.isLoading || (trip?.isLoading && !trip.activeTrip)) return <AppLoadingState local />;
  if (!account?.user) return <AppButton component={Link} href="/login?returnTo=%2Fexplore%3Ftab%3Dplaces">{t("mapSearchLogin")}</AppButton>;
  const needsInput = term.length === 1 || (!term && destination.length < 2);
  let status = null;
  if (needsInput) status = <AppEmptyState compact title={t("enterMoreCharacters")} />;
  else if (search.loading) status = <AppLoadingState local />;
  else if (search.error) status = <AppButton intent="secondary" onClick={() => void search.refetch()}>{t("retry")}</AppButton>;
  else if (!count) status = gallery.loading ? <AppLoadingState local />
    : <AppEmptyState compact title={t(highlights ? "noPhotoPicks" : "noMapResults")} />;

  return (
    <Stack component="section" aria-label={t("discoverPlaces")} spacing={0.75} useFlexGap sx={{ minWidth: 0, pt: 0.5 }}>
      {status ?? (
        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", minWidth: 0, minHeight: 24 }}>
          <Typography variant="caption" color="text.secondary" noWrap>
            {t("placeCount", { count })} · {filterLabel}
          </Typography>
          <PhotoCredits photos={visible.map(card => card.photo)} />
        </Stack>
      )}
      <Box sx={{ display: status ? "none" : "grid", gridTemplateColumns: {
        xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))",
        md: "repeat(4, minmax(0, 1fr))", xl: "repeat(5, minmax(0, 1fr))",
      }, columnGap: { xs: 1.5, sm: 2 }, rowGap: 2.5 }}>
        {places.map(place => {
          const image = images.get(place.id);
          if (highlights && !image) return null;
          const { title, address, prediction } = place;
          return (
            <ExploreCard key={place.id} title={title} image={image} fallback={fallback}
              label={[t("viewPlace"), title, address].filter(Boolean).join(" · ")}
              onChoose={() => onChoose(prediction, category)}
              action={add(place)}
              metadata={address && address !== title && (
                <Typography component="span" variant="caption" color="text.secondary" title={address}
                  sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5, minWidth: 0 }}>
                  <LocationOnOutlinedIcon sx={{ fontSize: 14, flexShrink: 0 }} />
                  <Box component="span" sx={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {address}
                  </Box>
                </Typography>
              )}
            />
          );
        })}
      </Box>
    </Stack>
  );
}
