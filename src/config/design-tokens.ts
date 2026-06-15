/**
 * Brand colour tokens for contexts that need a literal value rather than a
 * CSS variable (e.g. Recharts series colours, @react-pdf/renderer styles).
 * Keep these in sync with the CSS custom properties in src/app/globals.css.
 */

export const COLORS = {
  primary: "#0B2A6B",
  primaryForeground: "#FFFFFF",
  accent: "#10B981",
  accentForeground: "#022C22",
  success: "#10B981",
  warning: "#D97706",
  destructive: "#DC2626",
  muted: "#F1F5F9",
  mutedForeground: "#475569",
  border: "#E2E8F0",
  background: "#FFFFFF",
  foreground: "#0B1220",
} as const;

/** Ordered palette for multi-series charts (lender comparisons, etc). */
export const CHART_PALETTE = [
  COLORS.primary,
  COLORS.accent,
  "#2563EB",
  "#D97706",
  "#64748B",
] as const;

/** Colour bands for gauge-style charts (eligibility, risk, health scores). */
export const GAUGE_BANDS = {
  low: COLORS.destructive,
  medium: COLORS.warning,
  high: COLORS.success,
} as const;
