"use client";
import { useEffect, useRef } from "react";
import { Box, Stack } from "@mui/material";
import { useTranslations } from "next-intl";
import { AppSegmentedControl } from "@/base/components/ui";
import type { MapPlacePrediction } from "@/base/types/maps";
import type { ActivityCategory } from "@/base/constants";
import type useExplorePlaces from "../hooks/useExplorePlaces";
import type { ExploreItinerary } from "../types";
import PublishedTripPicker from "./PublishedTripPicker";
import ExplorePlaceSuggestions from "./ExplorePlaceSuggestions";
import ExploreTripTarget from "./ExploreTripTarget";
import { useOptionalTripContext } from "@/features/trip/context/TripContext";
import AppSheetHandle from "@/base/components/ui/AppSheetHandle";
import ExploreFilters from "./ExploreFilters";
import type useExploreMapSearch from "../hooks/useExploreMapSearch";
import type { TemplatePlaceSeed } from "@/features/plan-template/components/AddTemplatePlaceDialog";
import { glassSurface } from "@/base/theme/surfaces";

const resultsSx = {
  flex: 1, minHeight: 0, minWidth: 0,
  // Keep the horizontally scrollable filters at their natural height.
  "&:not([hidden])": {
    display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gridTemplateRows: "max-content minmax(0, 1fr)",
  },
  px: 1.5, pt: 0.5,
};

const listSx = {
  display: "flex", flexDirection: "column", minHeight: 0, minWidth: 0,
  overflowY: "auto", overscrollBehaviorY: "contain", pb: 2,
  "& > *": { flex: "1 0 auto" },
};

type Level = "peek" | "half" | "full";

interface Props {
  visible: boolean;
  tab: "itineraries" | "places";
  onTabChange: (tab: "itineraries" | "places") => void;
  model: ReturnType<typeof useExplorePlaces>;
  onChooseTrip: (trip: ExploreItinerary) => void;
  onChoosePlace: (place: MapPlacePrediction, category: ActivityCategory) => void;
  search: ReturnType<typeof useExploreMapSearch>;
  onAdd: (place: TemplatePlaceSeed) => void;
  level: Level;
  onLevelChange: (value: Level) => void;
  onPanelInsetChange: (inset: number) => void;
}
const ExploreBrowseSheet = ({ visible, tab, onTabChange, model, onChooseTrip, onChoosePlace,
  search, onAdd, level, onLevelChange, onPanelInsetChange }: Props) => {
  const t = useTranslations("explore");
  const collapsed = level === "peek";
  const tripContext = useOptionalTripContext();
  const target = tab === "places" && !collapsed ? tripContext : null;
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = panel.current;
    if (!node || !visible) return;
    const report = () => onPanelInsetChange(Math.max(0, window.innerHeight - node.getBoundingClientRect().top));
    // Report the settled size once, not every frame of the height transition.
    let timer: number;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(report, 60);
    });
    observer.observe(node);
    window.addEventListener("resize", report);
    report();
    return () => { window.clearTimeout(timer); observer.disconnect(); window.removeEventListener("resize", report); onPanelInsetChange(0); };
  }, [onPanelInsetChange, visible]);
  const expand = () => onLevelChange(collapsed ? "half" : "full");
  const shrink = () => onLevelChange(level === "full" ? "half" : "peek");
  return (
    <Stack component="section" ref={panel} aria-label={t("discover")} hidden={!visible} inert={!visible}
      sx={theme => ({
        ...glassSurface(theme, "panel"),
        display: visible ? "flex" : "none", pointerEvents: "auto", minHeight: 0,
        height: collapsed ? 104 : level === "half" ? "min(100%, max(56%, 290px))" : "100%", overflow: "hidden",
        "@media (prefers-reduced-motion: no-preference)": { transition: "height 220ms ease-out" },
        borderRadius: "var(--app-radius-panel)",
        ...(collapsed && { width: "100%", maxWidth: 440, alignSelf: "center" }),
      })}>
      <AppSheetHandle targetRef={panel} onDismiss={shrink} onExpand={expand}
        onActivate={() => level === "full" ? onLevelChange("peek") : expand()}
        expanded={!collapsed} label={t(level === "full" ? "collapseBrowse" : "expandBrowse")} />
      {target?.activeTrip && <ExploreTripTarget trip={target.activeTrip} onChange={next => {
        search.clear();
        target.selectTrip(next.id);
      }} />}
      <Box sx={{ px: 1.5, pb: target?.activeTrip ? 0.25 : 1, flexShrink: 0, width: "100%", maxWidth: 480, alignSelf: "center" }}>
        <AppSegmentedControl value={tab} label={t("discover")} surface="transparent" shape="rounded"
          options={[{ value: "itineraries", label: t("itineraries") }, { value: "places", label: t("places") }]}
          sx={{
            bgcolor: "action.hover",
            "& [data-segment-surface]": { display: "none" },
            "& [data-segment-indicator]": { boxShadow: "none" },
            "& [data-segment] .MuiTypography-root": { whiteSpace: "normal", fontSize: { xs: 13, sm: 14 }, lineHeight: 1.25 },
          }}
          onChange={onTabChange} />
      </Box>
      <Box id="explore-results" hidden={collapsed} sx={{ display: collapsed ? "none" : "flex", minHeight: 0, flex: 1, flexDirection: "column" }}>
        <Box hidden={tab !== "itineraries"} sx={resultsSx}>
          {!collapsed && <ExploreFilters tab="itineraries" model={model} search={search} />}
          <Box sx={listSx}>
            <PublishedTripPicker model={model} onChoose={onChooseTrip} />
          </Box>
        </Box>
        <Box hidden={tab !== "places"} sx={resultsSx}>
          {!collapsed && <ExploreFilters tab="places" model={model} search={search} />}
          <Box sx={listSx}>
            <ExplorePlaceSuggestions onChoose={onChoosePlace} search={search} onAdd={onAdd} />
          </Box>
        </Box>
      </Box>
    </Stack>
  );
};
export default ExploreBrowseSheet;
