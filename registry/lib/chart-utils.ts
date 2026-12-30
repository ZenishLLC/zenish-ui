export const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const;

export type ChartSeries = {
  key: string;
  label: string;
  color?: string;
};

export type ChartDatum = Record<string, string | number | Date | null | undefined>;

export type ChartFormat =
  | "number"
  | "compact"
  | "currency"
  | "percent"
  | ((value: number) => string);

export type ChartFill = "gradient" | "solid" | "hatched" | "dotted" | "lines" | "duotone" | "blocks";

export type ChartMargin = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export function getSeriesColor(index: number, color?: string): string {
  return color ?? CHART_COLORS[index % CHART_COLORS.length]!;
}

export function mixColor(color: string, percent: number, base = "var(--card)"): string {
  return `color-mix(in oklch, ${color} ${percent}%, ${base})`;
}

const numFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const intFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatCompact(value: number): string {
  if (!Number.isFinite(value)) return "0";
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000_000) return `${sign}${Number((abs / 1_000_000_000).toFixed(1))}B`;
  if (abs >= 1_000_000) return `${sign}${Number((abs / 1_000_000).toFixed(1))}M`;
  if (abs >= 10_000) return `${sign}${Number((abs / 1_000).toFixed(1))}K`;
  if (abs >= 1_000) return `${sign}${Number((abs / 1_000).toFixed(1))}K`;
  if (Number.isInteger(abs)) return `${sign}${intFmt.format(abs)}`;
  return `${sign}${Number(abs.toFixed(1))}`;
}

export function formatChartValue(value: number, format: ChartFormat = "number"): string {
  if (!Number.isFinite(value)) return "0";
  if (typeof format === "function") return format(value);
  switch (format) {
    case "compact":
      return formatCompact(value);
    case "currency": {
      const abs = Math.abs(value);
      const sign = value < 0 ? "-" : "";
      if (abs >= 10_000) return `${sign}$${formatCompact(abs)}`;
      return `${sign}$${numFmt.format(abs)}`;
    }
    case "percent": {
      const rounded = Number(value.toFixed(1));
      return `${rounded}%`;
    }
    case "number":
    default:
      return numFmt.format(value);
  }
}

export function formatAxisTick(value: number, format: ChartFormat = "number"): string {
  if (!Number.isFinite(value)) return "0";
  if (typeof format === "function") return format(value);
  switch (format) {
    case "currency": {
      const sign = value < 0 ? "-" : "";
      const abs = Math.abs(value);
      return abs >= 1_000 ? `${sign}$${formatCompact(abs)}` : `${sign}$${intFmt.format(abs)}`;
    }
    case "percent":
      return `${Number(value.toFixed(0))}%`;
    case "compact":
    case "number":
    default:
      return Math.abs(value) >= 1_000 ? formatCompact(value) : numFmt.format(value);
  }
}

export function readNumeric(datum: ChartDatum | undefined, key: string): number {
  if (!datum) return 0;
  const raw = datum[key];
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (typeof raw === "string") {
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

export function readIndexLabel(datum: ChartDatum | undefined, indexKey: string): string {
  if (!datum) return "";
  const raw = datum[indexKey];
  if (raw == null) return "";
  if (raw instanceof Date) {
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(raw);
  }
  return String(raw);
}

/** Picks evenly spaced tick indices so axis labels stay readable without colliding. */
export function thinTickIndices(count: number, maxTicks: number): number[] {
  if (count <= 0) return [];
  if (count <= maxTicks) return Array.from({ length: count }, (_, i) => i);
  const clamped = Math.max(2, maxTicks);
  const stride = Math.ceil((count - 1) / (clamped - 1));
  const picked: number[] = [];
  for (let i = 0; i < count; i += stride) {
    picked.push(i);
  }
  const last = picked[picked.length - 1] ?? 0;
  if (count - 1 - last >= Math.max(1, Math.floor(stride * 0.6))) {
    picked.push(count - 1);
  }
  return picked;
}

/** Estimates a clean Y-axis left margin from formatted ticks to prevent label clipping. */
export function estimateYAxisWidth(ticks: readonly number[], format: ChartFormat = "number"): number {
  const longest = ticks.reduce((max, t) => Math.max(max, formatAxisTick(t, format).length), 2);
  return Math.min(68, Math.max(32, Math.ceil(longest * 6.8) + 12));
}

export function truncateLabel(label: string, maxChars: number): string {
  if (label.length <= maxChars) return label;
  return `${label.slice(0, Math.max(1, maxChars - 1))}…`;
}

export function buildDataSummary(
  title: string | undefined,
  data: readonly ChartDatum[],
  indexKey: string,
  series: readonly ChartSeries[],
  format: ChartFormat = "number",
): string {
  const prefix = title ? `${title}. ` : "";
  if (!data.length) return `${prefix}No data available.`;
  const first = readIndexLabel(data[0], indexKey);
  const last = readIndexLabel(data[data.length - 1], indexKey);
  const range = data.length === 1 ? `1 point (${first}).` : `${data.length} points from ${first} to ${last}.`;
  const parts = series.slice(0, 3).map((s) => {
    const vals = data.map((d) => readNumeric(d, s.key));
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const latest = vals[vals.length - 1] ?? 0;
    return `${s.label}: min ${formatChartValue(min, format)}, max ${formatChartValue(max, format)}, latest ${formatChartValue(latest, format)}`;
  });
  return `${prefix}${range} ${parts.join("; ")}.`;
}

/** Deterministic Mulberry32 PRNG for reproducible layouts and demos. */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
