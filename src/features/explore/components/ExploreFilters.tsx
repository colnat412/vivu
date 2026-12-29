"use client";

import { Stack } from "@mui/material";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import AppsRoundedIcon from "@mui/icons-material/AppsRounded";
import { useTranslations } from "next-intl";
import { AppFilterChip } from "@/base/components/ui";
import { compactFilterChipSx } from "@/base/theme/control-density";
import { CATEGORY_CONFIG } from "@/base/constants";
import type useExplorePlaces from "../hooks/useExplorePlaces";
import type useExploreMapSearch from "../hooks/useExploreMapSearch";
import { PLACE_CATEGORIES, PLACE_ACTIVITY_CATEGORIES } from "../types";

interface Props {
  tab: "itineraries" | "places";
  model: ReturnType<typeof useExplorePlaces>;
  search: ReturnType<typeof useExploreMapSearch>;
  floating?: boolean;
}

export default function ExploreFilters({ tab, model, search, floating }: Props) {
  const t = useTranslations("explore");
  const places = tab === "places";
  const value = places ? search.filter : model.category;
  const chipSx = { ...compactFilterChipSx, flexShrink: 0, "& .MuiChip-icon": { fontSize: 16 } };
  return (
    <Stack direction="row" spacing={1} useFlexGap role="group" aria-label={t(places ? "placeFilters" : "filters")}
      sx={{ overflowX: "auto", minWidth: 0, py: 0.75, pr: 2, overscrollBehaviorX: "contain",
        scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" },
        maskImage: "linear-gradient(to right, black calc(100% - 14px), transparent)",
        ...(floating && { mt: 1, px: 1, bgcolor: "background.paper", borderRadius: "var(--app-radius-control)" }) }}>
      <AppFilterChip compact sx={chipSx} label={t(places && !search.term ? "highlights" : "all")}
        icon={places && !search.term ? <TrendingUpRoundedIcon /> : <AppsRoundedIcon />} selected={!value}
        onClick={() => places ? search.setFilter("") : model.changeCategory("")} />
      {PLACE_CATEGORIES.map(key => {
        if (places && key === "OTHER") return null;
        const category = PLACE_ACTIVITY_CATEGORIES[key];
        return <AppFilterChip compact key={key} label={t(`categories.${key}`)} sx={chipSx}
          icon={CATEGORY_CONFIG[category].icon} selected={value === (places ? category : key)}
          onClick={() => places ? search.setFilter(category) : model.changeCategory(key)} />;
      })}
    </Stack>
  );
}
