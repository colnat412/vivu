"use client";
import { useMemo, useState } from "react";
import {
  Box,
  IconButton,
  InputAdornment,
  Stack,
  Typography,
  Tooltip,
} from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import { compactSearchFieldSx } from "@/base/theme/control-density";
import ExploreFilters from "./ExploreFilters";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import MyLocationRoundedIcon from "@mui/icons-material/MyLocationRounded";
import AddLocationAltOutlinedIcon from "@mui/icons-material/AddLocationAltOutlined";
import { useTranslations } from "next-intl";
import { AppButton, AppLoadingIndicator, AppTextField, AppToast } from "@/base/components/ui";
import AppPlaceMap, {
  type PlaceMapPin,
} from "@/base/components/ui/AppPlaceMap";
import type { MapPlacePrediction } from "@/base/types/maps";
import TemplateExploreSheet, {
  type TemplateActivityMapPin,
} from "@/features/plan-template/components/TemplateExploreSheet";
import AddTemplatePlaceDialog, {
  type TemplatePlaceSeed,
} from "@/features/plan-template/components/AddTemplatePlaceDialog";
import useExplorePlaces from "../hooks/useExplorePlaces";
import useExploreMapSearch from "../hooks/useExploreMapSearch";
import useDeviceLocation from "@/base/hooks/use-device-location";
import type { ExploreItinerary, ExploreMapSelection } from "../types";
import ExploreMapSearch from "./ExploreMapSearch";
import ExploreBrowseSheet from "./ExploreBrowseSheet";
import type { ActivityCategory } from "@/base/constants";
import { compactTouchTarget } from "@/base/theme/interactions";
import { glassSurface } from "@/base/theme/surfaces";
const ignorePanelInset = () => undefined;
export default function ExploreView({ initialTab = "itineraries" }: {
  initialTab?: "itineraries" | "places";
}) {
  const t = useTranslations("explore");
  const model = useExplorePlaces();
  const location = useDeviceLocation();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [tab, setCurrentTab] = useState<"itineraries" | "places">(initialTab);
  const [placesLoaded, setPlacesLoaded] = useState(initialTab === "places");
  const setTab = (value: typeof tab) => {
    if (value === "places") setPlacesLoaded(true);
    setCurrentTab(value);
  };
  const [level, setLevel] = useState<"peek" | "half" | "full">(initialTab === "places" ? "full" : "half");
  const search = useExploreMapSearch(placesLoaded);
  const [placeCategory, setPlaceCategory] = useState<ActivityCategory>("OTHER");
  const [dayPins, setDayPins] = useState<TemplateActivityMapPin[]>([]);
  const [selectedStopId, setSelectedStopId] = useState("");
  const [panelInset, setPanelInset] = useState(0);
  const [focusVersion, setFocusVersion] = useState(0);
  const [tripFocus, setTripFocus] = useState<PlaceMapPin | null>(null);
  const [pickedPlace, setPickedPlace] = useState<ExploreMapSelection | null>(
    null,
  );
  const [placeCardOpen, setPlaceCardOpen] = useState(false);
  const [placeToAdd, setPlaceToAdd] = useState<TemplatePlaceSeed | null>(null);
  const place = search.chosen ? search.selection : pickedPlace;
  const seed = search.chosen
    ? {
        title: search.chosen.mainText || search.chosen.description,
        location: search.chosen.description || search.chosen.mainText,
        category: placeCategory,
      }
    : pickedPlace?.activity;
  const pins = useMemo(() => {
    if (sheetOpen && model.selected) return dayPins;
    if (tab === "itineraries" && !place) return model.pins;
    const suggestedPins = search.options.flatMap((prediction) => {
      if (search.chosen?.placeId === prediction.placeId && place) return [];
      const point = prediction.coordinates;
      return point && Number.isFinite(point.latitude) && Math.abs(point.latitude) <= 85 &&
        Number.isFinite(point.longitude) && Math.abs(point.longitude) <= 180
        ? [{ ...point, id: `suggestion:${prediction.source}:${prediction.placeId}`, title: prediction.mainText || prediction.description }]
        : [];
    });
    const visible = tab === "itineraries" ? model.pins : suggestedPins;
    return place && !visible.some((pin) => pin.id === place.id)
      ? [...visible, place]
      : visible;
  }, [sheetOpen, model.selected, dayPins, model.pins, place, tab, search.options, search.chosen]);
  const chooseTrip = (trip: ExploreItinerary) => {
    setTab("itineraries");
    if (model.selected?.id === trip.id) {
      setSheetOpen(true);
      setPlaceCardOpen(false);
      return;
    }
    model.setSelectedId(trip.id);
    setSheetOpen(true);
    setSelectedStopId("");
    setPickedPlace(null);
    setPlaceCardOpen(false);
    search.clear();
    setTripFocus(
      trip.latitude !== null && trip.longitude !== null
        ? {
            id: trip.id,
            title: trip.title,
            latitude: trip.latitude,
            longitude: trip.longitude,
          }
        : null,
    );
    setFocusVersion((value) => value + 1);
  };
  const choosePrediction = (prediction: MapPlacePrediction, category: ActivityCategory = "OTHER") => {
    setTab("places");
    setPlaceCategory(category);
    model.setSelectedId(null);
    setTripFocus(null);
    setPickedPlace(null);
    setPlaceCardOpen(true);
    setSheetOpen(false);
    search.choose(prediction);
    setFocusVersion((value) => value + 1);
  };
  const selectPin = (id: string) => {
    const suggestion = search.options.find((prediction) => `suggestion:${prediction.source}:${prediction.placeId}` === id);
    if (suggestion && tab === "places") {
      choosePrediction(suggestion, search.category);
      return;
    }
    if (place?.id === id) {
      setPlaceCardOpen(true);
      return;
    }
    const stop = dayPins.find((pin) => pin.id === id);
    if (stop && model.selected) {
      setSelectedStopId(id);
      search.clear();
      setPickedPlace({
        ...stop,
        description: stop.activity.location ?? "",
        activity: stop.activity,
      });
      setPlaceCardOpen(!sheetOpen);
      setFocusVersion((value) => value + 1);
      return;
    }
    const trip = model.items.find((item) => item.id === id);
    if (trip) chooseTrip(trip);
  };
  const selection = search.chosen
    ? search.selection
    : (pickedPlace ?? tripFocus);
  const browsing = !sheetOpen && !placeCardOpen;
  const searchTrips = tab === "itineraries" && !placeCardOpen;
  return (
    <Box
      sx={{
        flex: "1 1 0",
        minHeight: 0,
        position: "relative",
        isolation: "isolate",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          display: "flex",
          "& .maplibregl-ctrl-bottom-right, & .vietmapgl-ctrl-bottom-right": {
            bottom: "calc(var(--app-bottom-navigation-space, 0px) + 8px)",
          },
        }}
      >
        <AppPlaceMap
          pins={pins}
          selected={selection}
          focusVersion={focusVersion}
          fitVersion={browsing && !selection && level !== "full" ? (level === "peek" ? 2 : 1) : 0}
          bottomInset={placeCardOpen ? 0 : panelInset}
          currentLocation={location.coordinates}
          locationVersion={location.version}
          labelMinZoom={level === "peek" ? 7 : 11}
          pinVariant="badge"
          onSelect={selectPin}
          onVenue={({ name, latitude, longitude }) => choosePrediction({
            placeId: `poi:${latitude},${longitude}:${name}`,
            mainText: name, description: name, secondaryText: "", source: "vietmap",
            coordinates: { latitude, longitude },
          })}
        />
      </Box>
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: { xs: 0, md: "auto" },
          width: { md: 440 },
          p: 1.5,
          pt: "calc(12px + env(safe-area-inset-top, 0px))",
        }}
      >
        <Box hidden={!searchTrips}>
          <AppTextField placeholder={t("searchPublished")} size="small" variantType="search" fullWidth
            value={model.search} onChange={event => {
              if (sheetOpen) {
                setSheetOpen(false);
                model.setSelectedId(null);
                setTripFocus(null);
                setPickedPlace(null);
              }
              model.changeSearch(event.target.value);
            }}
            slotProps={{
              htmlInput: { maxLength: 200, "aria-label": t("searchPublished") },
              input: { startAdornment: <InputAdornment position="start"><SearchRoundedIcon sx={{ color: "text.secondary", fontSize: 18 }} /></InputAdornment> },
            }} sx={compactSearchFieldSx} />
        </Box>
        <Box hidden={searchTrips}>
          <ExploreMapSearch model={search} showDropdown={!searchTrips && (!browsing || level === "peek")}
            onChoose={prediction => choosePrediction(prediction, search.category)}
            onInput={text => {
              if (sheetOpen) {
                setSheetOpen(false);
                model.setSelectedId(null);
                setTripFocus(null);
              }
              setTab("places");
              setPickedPlace(null);
              setPlaceCardOpen(false);
              search.changeSearch(text);
            }} />
        </Box>
        {browsing && level === "peek" && <ExploreFilters tab={tab} model={model} search={search} floating />}
      </Box>
      {browsing && level !== "full" && (
        <Box sx={{
          position: "absolute", right: 16,
          top: level === "peek" ? "calc(122px + env(safe-area-inset-top, 0px))" : "calc(76px + env(safe-area-inset-top, 0px))",
        }}>
          <Tooltip title={t(location.locating ? "locating" : "currentLocation")}>
            <span style={{ display: "flex" }}><IconButton aria-label={t(location.locating ? "locating" : "currentLocation")}
              aria-busy={location.locating} disabled={location.locating} onClick={() => { setLevel("peek"); location.locate(); }}
              sx={{ ...compactTouchTarget, width: 36, height: 36, minWidth: 36, minHeight: 36, p: 0.5, bgcolor: "background.paper", border: 1, borderColor: "divider",
                "&::before": { ...compactTouchTarget["&::before"], top: -4, bottom: -4, insetInline: -4 },
                borderRadius: "var(--app-radius-control)", "&:hover, &.Mui-disabled": { bgcolor: "background.paper" } }}>
              {location.locating ? <AppLoadingIndicator /> : <MyLocationRoundedIcon sx={{ fontSize: 18 }} />}
            </IconButton></span>
          </Tooltip>
        </Box>
      )}
      <Stack
        spacing={1}
        useFlexGap
        sx={{
          position: "absolute",
          bottom: "calc(var(--app-bottom-navigation-space, 0px) + 12px)",
          ...(browsing && { top: "calc(68px + env(safe-area-inset-top, 0px))", justifyContent: "flex-end" }),
          left: 12,
          right: { xs: 12, md: browsing ? 12 : "auto" },
          width: { md: browsing ? "auto" : 408 },
          maxHeight: "calc(100% - 80px - var(--app-bottom-navigation-space, 0px) - env(safe-area-inset-top, 0px))",
          minWidth: 0,
          pointerEvents: "none",
        }}
      >
        <ExploreBrowseSheet visible={browsing}
          tab={tab} onTabChange={value => {
            setTab(value);
            setPickedPlace(null);
          }}
          level={level} onLevelChange={setLevel} search={search} onAdd={setPlaceToAdd}
          model={model} onChooseTrip={chooseTrip}
          onChoosePlace={choosePrediction} onPanelInsetChange={setPanelInset} />
        {model.selected && (
          <TemplateExploreSheet
            key={model.selected.id}
            templateId={model.selected.id}
            visible={sheetOpen}
            selectedStopId={selectedStopId}
            onStopsChange={setDayPins}
            onPanelInsetChange={sheetOpen ? setPanelInset : ignorePanelInset}
            onSelectStop={(id) => {
              setSelectedStopId(id);
              const stop = dayPins.find((pin) => pin.id === id);
              if (stop) {
                search.clear();
                setPickedPlace({
                  ...stop,
                  description: stop.activity.location ?? "",
                  activity: stop.activity,
                });
                setFocusVersion((value) => value + 1);
              }
            }}
            onRequestAdd={setPlaceToAdd}
            onClose={() => { setSheetOpen(false); model.setSelectedId(null); setTripFocus(null); setPickedPlace(null); }}
          />
        )}
        {placeCardOpen && seed && !sheetOpen && (
          <Stack
            spacing={1}
            useFlexGap
            sx={(theme) => ({
              ...glassSurface(theme, 'panel'),
              p: 1.5,
              color: "text.primary",
              borderRadius: "var(--app-radius-card)",
              minWidth: 0,
              maxHeight: "35dvh",
              overflowY: "auto",
              pointerEvents: "auto",
            })}
          >
            <Stack
              direction="row"
              sx={{ alignItems: "flex-start", minWidth: 0 }}
            >
              <Stack spacing={0.5} useFlexGap sx={{ minWidth: 0, flex: 1 }}>
                <Typography
                  sx={{
                    fontWeight: 700,
                    overflowWrap: "anywhere",
                    overflow: "hidden",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                  }}
                >
                  {seed.title}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ overflowWrap: "anywhere" }}
                >
                  {seed.location === seed.title && place
                    ? `${place.latitude.toFixed(6)}, ${place.longitude.toFixed(6)}`
                    : seed.location}
                </Typography>
              </Stack>
              <IconButton
                aria-label={t("closePlace")}
                onClick={() => { setPlaceCardOpen(false); search.closePreview(); setPickedPlace(null); }}
                sx={{ width: 44, height: 44, flexShrink: 0 }}
              >
                <CloseRoundedIcon />
              </IconButton>
            </Stack>
            {search.resolving && <AppLoadingIndicator />}
            <AppButton
              intent="primary"
              startIcon={<AddLocationAltOutlinedIcon />}
              disabled={search.resolving}
              onClick={() => setPlaceToAdd({
                ...seed,
                pin: place ? { latitude: place.latitude, longitude: place.longitude } : undefined,
              })}
            >
              {t("addToCurrentPlan")}
            </AppButton>
          </Stack>
        )}
      </Stack>
      <AppToast open={Boolean(location.error)} message={location.error ? t(location.error) : ""}
        severity="error" onClose={location.clearError} />
      {placeToAdd && (
        <AddTemplatePlaceDialog
          place={placeToAdd}
          onClose={() => setPlaceToAdd(null)}
        />
      )}
    </Box>
  );
}
