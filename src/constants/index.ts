/**
 * Shared UI constants – colors, palettes, stage maps.
 * Import from here instead of re-declaring per file.
 */
import type { OpportunityStage } from "../data/mockData";

// ---------------------------------------------------------------------------
// Chart palette
// ---------------------------------------------------------------------------

/** Use `CHART_COLORS[i % CHART_COLORS.length]` for sequential chart series. */
export const CHART_COLORS = [
  "#6366f1", // indigo
  "#06b6d4", // cyan
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ef4444", // red
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#0ea5e9", // sky
] as const;

// ---------------------------------------------------------------------------
// Semantic color tokens (mirror the CSS variable values)
// ---------------------------------------------------------------------------

export const COLOR_SUCCESS = "#10b981";
export const COLOR_WARNING = "#f59e0b";
export const COLOR_DANGER  = "#ef4444";
export const COLOR_INFO    = "#3b82f6";
export const COLOR_INDIGO  = "#6366f1";
export const COLOR_VIOLET  = "#8b5cf6";
export const COLOR_PINK    = "#ec4899";
export const COLOR_SKY     = "#0ea5e9";
export const COLOR_CYAN    = "#06b6d4";

// ---------------------------------------------------------------------------
// Domain color maps
// ---------------------------------------------------------------------------

/** CRM / Sales opportunity stage colors */
export const STAGE_COLORS: Record<OpportunityStage, string> = {
  Prospecting:          "#94a3b8",
  Qualification:        "#60a5fa",
  "Needs Analysis":     "#a78bfa",
  "Value Proposition":  "#f59e0b",
  Decision:             "#fb923c",
  "Closed Won":         "#34d399",
  "Closed Lost":        "#f87171",
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Color for a quota-attainment percentage (>=90 → green, >=70 → amber, else red) */
export const attainmentColor = (pct: number): string =>
  pct >= 90 ? COLOR_SUCCESS : pct >= 70 ? COLOR_WARNING : COLOR_DANGER;
