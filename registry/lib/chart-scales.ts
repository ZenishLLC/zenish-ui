import { scaleBand, scaleLinear, scalePoint, type ScaleBand, type ScaleLinear, type ScalePoint } from "d3-scale";
import { readNumeric, type ChartDatum } from "@/lib/chart-utils";

export type DomainOptions = {
  zeroBaseline?: boolean;
  /** The scale never goes past this, such as 100 for a share. */
  ceiling?: number;
  padding?: number;
  domain?: [number, number];
};

/** Computes a non-degenerate numeric domain for empty, single-point, zero and negative series. */
export function computeNumericDomain(values: readonly number[], options: DomainOptions = {}): [number, number] {
  const { zeroBaseline = true, padding = 0.08, domain, ceiling = Infinity } = options;
  if (domain) return domain;

  const finite = values.filter((v) => Number.isFinite(v));
  if (finite.length === 0) return [0, 1];

  let min = Math.min(...finite);
  let max = Math.max(...finite);

  if (min === 0 && max === 0) return [0, 1];

  if (zeroBaseline) {
    if (min > 0) min = 0;
    if (max < 0) max = 0;
  }

  if (min === max) {
    const spread = Math.abs(min) * 0.2 || 1;
    return [min - spread, max + spread];
  }

  const span = max - min;
  const pad = span * padding;
  const lo = zeroBaseline && min === 0 ? 0 : min - pad;
  const hi = zeroBaseline && max === 0 ? 0 : max <= ceiling ? Math.min(ceiling, max + pad) : max + pad;
  return [lo, hi];
}

/** Computes a domain for stacked or 100%-stacked series, separating positive and negative stacks. */
export function computeStackedDomain(
  data: readonly ChartDatum[],
  keys: readonly string[],
  options: { percent?: boolean; padding?: number } = {},
): [number, number] {
  if (options.percent) return [0, 100];
  if (data.length === 0 || keys.length === 0) return [0, 1];

  const totals: number[] = [];
  for (const row of data) {
    let pos = 0;
    let neg = 0;
    for (const key of keys) {
      const v = readNumeric(row, key);
      if (v >= 0) pos += v;
      else neg += v;
    }
    totals.push(pos, neg);
  }
  return computeNumericDomain(totals, { zeroBaseline: true, padding: options.padding ?? 0.08 });
}

export function buildLinearYScale(domain: [number, number], innerHeight: number, tickCount = 4): ScaleLinear<number, number> {
  return scaleLinear()
    .domain(domain)
    .range([Math.max(1, innerHeight), 0])
    .nice(Math.max(2, tickCount));
}

export function buildLinearXScale(domain: [number, number], innerWidth: number, tickCount = 5): ScaleLinear<number, number> {
  return scaleLinear()
    .domain(domain)
    .range([0, Math.max(1, innerWidth)])
    .nice(Math.max(2, tickCount));
}

export function buildBandScale(
  labels: readonly string[],
  size: number,
  paddingInner = 0.28,
  paddingOuter = 0.14,
): ScaleBand<string> {
  return scaleBand<string>()
    .domain(labels)
    .range([0, Math.max(1, size)])
    .paddingInner(paddingInner)
    .paddingOuter(paddingOuter);
}

export function buildPointScale(labels: readonly string[], size: number, padding = 0.2): ScalePoint<string> {
  return scalePoint<string>()
    .domain(labels)
    .range([0, Math.max(1, size)])
    .padding(padding);
}

/** Returns a few clean ticks. Both ends of the scale get one whenever a round step allows it. */
export function getSmartLinearTicks(scale: ScaleLinear<number, number>, maxTicks = 5): number[] {
  const [low = 0, high = 0] = scale.domain();
  const near = (a = NaN, b = NaN) => Math.abs(a - b) < Math.abs(high - low) * 1e-6;
  for (const [least, most] of [[4, maxTicks + 1], [4, maxTicks + 2], [2, maxTicks + 1]] as const) {
    for (let count = Math.max(2, maxTicks); count > 0; count--) {
      const ticks = scale.ticks(count);
      if (ticks.length >= least && ticks.length <= most && near(ticks[0], low) && near(ticks.at(-1), high)) return ticks;
    }
  }
  const ticks = scale.ticks(Math.max(2, maxTicks));
  const step = Math.ceil(ticks.length / (maxTicks + 1));
  return ticks.filter((_, i) => i % step === 0);
}

/** Maps a pointer offset along an axis to the closest datum index. */
export function findNearestIndex(offset: number, innerSize: number, count: number): number | null {
  if (count <= 0 || innerSize <= 0) return null;
  if (count === 1) return 0;
  const ratio = Math.max(0, Math.min(1, offset / innerSize));
  return Math.round(ratio * (count - 1));
}
