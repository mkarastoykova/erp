/**
 * Shared formatting utilities – import these instead of defining helpers per-file.
 */

/** $1.2M / $850K / $1,250 */
export const formatCurrency = (v: number): string => {
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `$${(v / 1_000).toFixed(0)}K`;
  return `$${v.toLocaleString()}`;
};

/** Always abbreviate to K, e.g. $850K */
export const formatK = (v: number): string =>
  `$${(v / 1_000).toFixed(0)}K`;

/** Full currency with cents: $1,234.56 */
export const formatMoney = (v: number): string =>
  `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** 85 → "85%" */
export const formatPercent = (v: number): string => `${v}%`;

/** Locale-separated number: 1234567 → "1,234,567" */
export const formatNumber = (v: number): string => v.toLocaleString();

/** Current date as YYYY-MM-DD */
export const todayISO = (): string => new Date().toISOString().slice(0, 10);
