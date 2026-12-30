"use client";

import { area as d3Area, curveMonotoneX, line as d3Line } from "d3-shape";
import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import {
  ChartAxisX,
  ChartAxisY,
  ChartCrosshair,
  ChartFrame,
  ChartGrid,
  ChartLegend,
  ChartTooltip,
} from "@/lib/chart-frame";
import { buildLinearYScale, computeNumericDomain, findNearestIndex, getSmartLinearTicks } from "@/lib/chart-scales";
import {
  estimateYAxisWidth,
  formatChartValue,
  getSeriesColor,
  mixColor,
  thinTickIndices,
  type ChartFormat,
} from "@/lib/chart-utils";
import { instant } from "@/lib/motion";

export type RangePoint = {
  period: string;
  /** Observed actual value (omit for future forecast steps). */
  actual?: number;
  /** Central forecast or median estimate. */
  median: number;
  /** Outer confidence band (e.g. P10..P90). */
  low: number;
  high: number;
  /** Optional inner tighter confidence band (e.g. P25..P75). */
  innerLow?: number;
  innerHigh?: number;
};

export type RangeAreaChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly RangePoint[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  color?: string;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

/** Forecast fan chart showing observed actuals, median projection and confidence bands. */
export function RangeAreaChart({
  data,
  format = "number",
  height = 220,
  label = "Forecast fan chart",
  color = getSeriesColor(0),
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: RangeAreaChartProps) {
  const reduced = useReducedMotion();
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: data.length });

  const allVals = data.flatMap((d) =>
    [d.actual, d.median, d.low, d.high, d.innerLow, d.innerHigh].filter((v): v is number => typeof v === "number"),
  );
  const domain = computeNumericDomain(allVals, { zeroBaseline: false, padding: 0.1 });

  const active = activeIndex != null ? data[activeIndex] : undefined;
  const announcement = active
    ? `${active.period}: ${
        active.actual != null ? `actual ${formatChartValue(active.actual, format)}` : `forecast ${formatChartValue(active.median, format)}`
      }, range ${formatChartValue(active.low, format)} to ${formatChartValue(active.high, format)}`
    : "";

  const summary =
    data.length > 0
      ? `${label}. ${data.length} periods from ${data[0]!.period} to ${data[data.length - 1]!.period}.`
      : `${label}. No forecast data available.`;

  return (
    <ChartFrame
      data-slot="range-area-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={data.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showLegend ? (
          <ChartLegend
            series={[
              { key: "actual", label: "Actual / median", color },
              { key: "inner", label: "50% band", color: mixColor(color, 44) },
              { key: "outer", label: "90% band", color: mixColor(color, 20) },
            ]}
          />
        ) : undefined
      }
      {...props}
    >
      {({ width, height: h }) => {
        const provisionalY = buildLinearYScale(domain, Math.max(40, h - 36), 4);
        const marginLeft = estimateYAxisWidth(getSmartLinearTicks(provisionalY, 4), format);
        const margin = { top: 10, right: 12, bottom: 26, left: marginLeft };
        const innerW = Math.max(20, width - margin.left - margin.right);
        const innerH = Math.max(20, h - margin.top - margin.bottom);

        const yScale = buildLinearYScale(domain, innerH, 4);
        const yTicks = getSmartLinearTicks(yScale, 4).map((v) => ({ value: v, pos: yScale(v) }));
        const xFor = (i: number) => (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);

        const maxXTicks = Math.max(2, Math.floor(innerW / 60));
        const xTicks = thinTickIndices(data.length, maxXTicks).map((i) => ({
          pos: xFor(i),
          label: data[i]!.period,
        }));

        const outerD =
          data.length > 1
            ? d3Area<RangePoint>()
                .x((_, i) => xFor(i))
                .y0((d) => yScale(d.low))
                .y1((d) => yScale(d.high))
                .curve(curveMonotoneX)([...data]) ?? ""
            : "";

        const hasInner = data.some((d) => d.innerLow != null && d.innerHigh != null);
        const innerD =
          hasInner && data.length > 1
            ? d3Area<RangePoint>()
                .x((_, i) => xFor(i))
                .y0((d) => yScale(d.innerLow ?? d.low))
                .y1((d) => yScale(d.innerHigh ?? d.high))
                .curve(curveMonotoneX)([...data]) ?? ""
            : "";

        const actualPts = data
          .map((d, i) => (d.actual != null ? { x: xFor(i), y: yScale(d.actual) } : null))
          .filter((p): p is { x: number; y: number } => p != null);
        const lastActualIdx = data.reduce((acc, d, i) => (d.actual != null ? i : acc), -1);
        const forecastPts = data
          .slice(Math.max(0, lastActualIdx))
          .map((d, off) => ({ x: xFor(Math.max(0, lastActualIdx) + off), y: yScale(d.median) }));

        const actualD =
          actualPts.length > 1
            ? d3Line<(typeof actualPts)[number]>()
                .x((p) => p.x)
                .y((p) => p.y)
                .curve(curveMonotoneX)(actualPts) ?? ""
            : "";
        const forecastD =
          forecastPts.length > 1
            ? d3Line<(typeof forecastPts)[number]>()
                .x((p) => p.x)
                .y((p) => p.y)
                .curve(curveMonotoneX)(forecastPts) ?? ""
            : "";

        const activeX = activeIndex != null ? xFor(activeIndex) : 0;

        return (
          <div className="relative h-full w-full">
            <svg
              width={width}
              height={h}
              role="img"
              aria-label={label}
              tabIndex={0}
              onKeyDown={onKeyDown}
              onFocus={onFocus}
              onBlur={onBlur}
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setActiveIndex(findNearestIndex(e.clientX - rect.left - margin.left, innerW, data.length));
              }}
              onPointerLeave={() => setActiveIndex(null)}
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <g transform={`translate(${margin.left},${margin.top})`}>
                <ChartGrid width={innerW} height={innerH} yTicks={yTicks} />

                <motion.g
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={reduced ? instant : { duration: 0.4 }}
                >
                  {outerD ? <path d={outerD} fill={color} fillOpacity={0.13} /> : null}
                  {innerD ? <path d={innerD} fill={color} fillOpacity={0.22} /> : null}
                  {forecastD ? (
                    <path d={forecastD} fill="none" stroke={color} strokeWidth={1.8} strokeDasharray="4 4" strokeLinecap="round" />
                  ) : null}
                  {actualD ? (
                    <path d={actualD} fill="none" stroke={color} strokeWidth={2.1} strokeLinecap="round" />
                  ) : null}
                </motion.g>

                {lastActualIdx >= 0 && lastActualIdx < data.length - 1 ? (
                  <line
                    x1={xFor(lastActualIdx)}
                    x2={xFor(lastActualIdx)}
                    y1={0}
                    y2={innerH}
                    stroke="var(--border)"
                    strokeDasharray="2 3"
                  />
                ) : null}

                {activeIndex != null && active ? (
                  <ChartCrosshair
                    x={activeX}
                    height={innerH}
                    points={[
                      {
                        y: yScale(active.actual ?? active.median),
                        color,
                      },
                    ]}
                  />
                ) : null}

                <ChartAxisY ticks={yTicks} format={format} />
                <ChartAxisX ticks={xTicks} y={innerH} maxLabelChars={innerW < 280 ? 5 : 9} />
              </g>
            </svg>

            <ChartTooltip
              open={active != null}
              x={margin.left + activeX}
              containerWidth={width}
              title={active?.period ?? ""}
              entries={
                active
                  ? [
                      {
                        key: "mid",
                        label: active.actual != null ? "Actual" : "Forecast",
                        value: formatChartValue(active.actual ?? active.median, format),
                        color,
                      },
                      {
                        key: "band",
                        label: "90% range",
                        value: `${formatChartValue(active.low, format)} – ${formatChartValue(active.high, format)}`,
                        color: mixColor(color, 35),
                      },
                    ]
                  : []
              }
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
