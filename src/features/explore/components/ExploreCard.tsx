"use client";

import type { ReactNode } from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import type { PlacePhoto } from "@/features/trip/utils/place-photos";
import PlaceThumbnail from "@/features/trip/components/PlaceThumbnail";

const twoLines = {
  display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
  overflow: "hidden", overflowWrap: "anywhere",
};

interface Props {
  featured?: boolean;
  title: string;
  label: string;
  src?: string;
  fallback?: ReactNode;
  image?: {
    photo: PlacePhoto;
    ready: boolean;
    onReady: () => void;
    onUnavailable: () => void;
  };
  subtitle?: string;
  selected?: boolean;
  action?: ReactNode;
  metadata?: ReactNode;
  children?: ReactNode;
  onChoose: () => void;
}

export default function ExploreCard({ featured, title, label, src, fallback, image, subtitle, selected, action, metadata, children, onChoose }: Props) {
  return (
    <Box component="article" data-liquid-skip sx={{ position: "relative", minWidth: 0, display: image && !image.ready && !fallback ? "none" : "block" }}>
      <ButtonBase onClick={onChoose} aria-label={label} aria-pressed={selected}
        sx={{
          display: "flex", flexDirection: "column", alignItems: "stretch", width: "100%",
          textAlign: "left", color: featured ? "common.white" : "text.primary",
          ...(featured && { overflow: "hidden", minHeight: "clamp(128px, 17dvh, 180px)", justifyContent: "flex-end",
            px: 1.5, pt: 4.5, pb: 1.25, bgcolor: "primary.dark", isolation: "isolate" }), borderRadius: "var(--app-radius-card)",
          "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: -2 },
          "@media (hover: hover) and (prefers-reduced-motion: no-preference)": {
            "& img": { transition: "transform 220ms ease" },
            "&:hover img": { transform: "scale(1.04)" },
          },
        }}>
        <Box component="span" sx={{
          position: "relative", width: "100%", aspectRatio: "var(--explore-cover-ratio, 4 / 3)", overflow: "hidden",
          borderRadius: "var(--app-radius-card)", bgcolor: "action.hover", color: "primary.main",
          ...(featured && { position: "absolute", inset: 0, aspectRatio: "auto", zIndex: -1,
            "&::after": { content: '""', position: "absolute", inset: 0, background: "linear-gradient(transparent, rgb(0 0 0 / 54%) 48%, rgb(0 0 0 / 80%))" } }),
          "& > [aria-hidden]": { display: "grid", placeItems: "center" },
          "& .MuiSvgIcon-root": { fontSize: 32 },
          ...(selected && { outline: "2px solid", outlineColor: "primary.main", outlineOffset: -2 }),
        }}>
          {image && !image.ready && fallback}
          <PlaceThumbnail src={src} size="cover" photo={image?.photo}
            onReady={image?.onReady} onUnavailable={image?.onUnavailable}>{fallback}</PlaceThumbnail>
        </Box>
        <Typography component="span" title={title} sx={{ ...twoLines, mt: featured ? 0 : 1, fontWeight: 700, fontSize: featured ? 17 : { xs: 14, sm: 16 }, lineHeight: 1.35 }}>
          {title}
        </Typography>
        {metadata}
        {subtitle && <Typography component="span" variant="caption" color={featured ? "inherit" : "text.secondary"} title={subtitle}
          sx={{ ...twoLines, mt: 0.375, lineHeight: 1.45, fontSize: { xs: 12, sm: 13 } }}>{subtitle}</Typography>}
      </ButtonBase>
      {action && <Box sx={{ position: "absolute", top: 2, right: 2, display: "flex",
        "& .MuiIconButton-root .template-save-icon": {
          bgcolor: "rgb(14 23 37 / 58%)", backdropFilter: "blur(8px)", borderRadius: "var(--app-radius-pill)",
        },
      }}>{action}</Box>}
      {children}
    </Box>
  );
}
