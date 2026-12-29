"use client";

import Link from "next/link";
import { Box, ButtonBase, IconButton, Stack, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { useTranslations } from "next-intl";
import { AppButton, AppEmptyState, AppLoadingState } from "@/base/components/ui";
import { CATEGORY_CONFIG, type ActivityCategory } from "@/base/constants";
import { useOptionalUserContext } from "@/features/user/context/UserContext";
import { useOptionalTripContext } from "@/features/trip/context/TripContext";
import PlaceThumbnail, { PhotoCredits, usePlacePhotos } from "@/features/trip/components/PlaceThumbnail";
import type { MapPlacePrediction } from "@/base/types/maps";
import type { TemplatePlaceSeed } from "@/features/plan-template/components/AddTemplatePlaceDialog";
import type useExploreMapSearch from "../hooks/useExploreMapSearch";
import ExploreTripTarget from "./ExploreTripTarget";

interface Props {
  search: ReturnType<typeof useExploreMapSearch>;
  onChoose: (place: MapPlacePrediction, category: ActivityCategory) => void;
  onAdd: (place: TemplatePlaceSeed) => void;
}

export default function ExplorePlaceSuggestions({ search, onChoose, onAdd }: Props) {
  const t = useTranslations("explore");
  const account = useOptionalUserContext();
  const trip = useOptionalTripContext()?.activeTrip;
  const { category, destination, options, term } = search;
  const config = CATEGORY_CONFIG[category];
  const photos = usePlacePhotos(options.map(place => place.mainText), destination || term);
  return (
    <Stack spacing={1} useFlexGap sx={{ minWidth: 0, pt: 0.5 }}>
      {trip && <ExploreTripTarget />}
      {account?.isLoading ? <AppLoadingState local />
        : !account?.user ? <AppButton component={Link} href="/login?returnTo=%2Fexplore">{t("mapSearchLogin")}</AppButton>
        : term.length === 1 || (!term && destination.length < 2) ? <AppEmptyState compact title={t("enterMoreCharacters")} />
        : search.loading ? <AppLoadingState local />
        : search.error ? <AppButton intent="secondary" onClick={() => void search.refetch()}>{t("retry")}</AppButton>
        : !options.length ? <AppEmptyState compact title={t("noMapResults")} />
        : <Box component="section" aria-label={t("discoverPlaces")}>
          <Typography component="h2" variant="subtitle2" sx={{ fontWeight: 700, mt: 0.5 }}>{options.length} {t("places")}</Typography>
          {options.map(place => {
            const title = place.mainText || place.description;
            const address = place.secondaryText || place.description;
            return (
              <Stack component="article" key={`${place.source}:${place.placeId}`} direction="row" spacing={1} useFlexGap
                data-liquid-skip sx={{ alignItems: "center", py: 1.25, "& + &": { borderTop: 1, borderColor: "divider" } }}>
                <ButtonBase onClick={() => onChoose(place, category)}
                  sx={{ flex: 1, minWidth: 0, gap: 1.5, justifyContent: "flex-start", textAlign: "left",
                    "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "primary.main" } }}>
                  <Box sx={{ position: "relative", flexShrink: 0, width: 64, height: 64, overflow: "hidden",
                    borderRadius: "var(--app-radius-card)", bgcolor: config.bg,
                    "& > [aria-hidden]": { display: "grid", placeItems: "center" },
                    "& .MuiSvgIcon-root": { fontSize: 26, "&&": { color: config.color } } }}>
                    <PlaceThumbnail size="cover" src={photos.find(photo => photo.title === place.mainText)?.src}>
                      {config.icon}
                    </PlaceThumbnail>
                  </Box>
                  <Box component="span" sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
                    <Typography component="span" variant="body2" sx={{ fontWeight: 700 }}>{title}</Typography>
                    {address && address !== title && <Typography component="span" variant="caption" color="text.secondary"
                      sx={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{address}</Typography>}
                  </Box>
                </ButtonBase>
                <IconButton color="primary" aria-label={`${t("addToCurrentPlan")} · ${title}`}
                  onClick={() => onAdd({ title, location: place.description || title, category, pin: place.coordinates })}
                  sx={{ width: 44, height: 44, bgcolor: "action.hover", borderRadius: "var(--app-radius-control)" }}>
                  <AddRoundedIcon />
                </IconButton>
              </Stack>
            );
          })}
        </Box>}
      <PhotoCredits photos={photos} />
    </Stack>
  );
}
