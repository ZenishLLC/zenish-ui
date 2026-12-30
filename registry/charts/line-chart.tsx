"use client";

import { curveLinear, curveMonotoneX, curveStepAfter, line as d3Line } from "d3-shape";
import { motion, useReducedMotion } from "motion/react";
import { useId, type ComponentProps } from "react";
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
  buildDataSummary,
  estimateYAxisWidth,
  formatChartValue,
  getSeriesColor,
  readIndexLabel,
  readNumeric,
  thinTickIndices,
  type ChartDatum,
  type ChartFormat,
  type ChartSeries,
} from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type LineSeries = ChartSeries & {
  dashed?: boolean;
  /** Renders as a quiet secondary benchmark line. */
  comparison?: boolean;
};

export type LineChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly ChartDatum[];
  series: readonly LineSeries[];
  index: string;
  format?: ChartFormat;
  height?: number;
  label?: string;
  curve?: "smooth" | "linear" | "step";
  dots?: boolean;
  glow?: boolean;
  zeroBaseline?: boolean;
  showGrid?: boolean;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

function getCurve(kind: "smooth" | "linear" | "step") {
  if (kind === "linear") return curveLinear;
  if (kind === "step") return curveStepAfter;
  return curveMonotoneX;
}

export function LineChart({
  data,
  series,
  index,
  format = "number",
  height = 220,
  label = "Line chart",
  curve = "smooth",
  dots = false,
  glow = false,
  zeroBaseline = false,
  showGrid = true,
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: LineChartProps) {
  const uid = useId().replace(/:/g, "");
  const reduced = useReducedMotion();
  const { activeIndex, setActiveIndex, hoveredSeries, setHoveredSeries, onKeyDown, onFocus, onBlur } =
    useChartInteraction({ count: data.length });

  const allValues = data.flatMap((row) => series.map((s) => readNumeric(row, s.key)));
  const domain = computeNumericDomain(allValues, { zeroBaseline });

  const activeDatum = activeIndex != null ? data[activeIndex] : undefined;
  const activeLabel = readIndexLabel(activeDatum, index);
  const announcement =
    activeDatum != null
      ? `${activeLabel}: ${series.map((s) => `${s.label} ${formatChartValue(readNumeric(activeDatum, s.key), format)}`).join(", ")}`
      : "";

  const summary = buildDataSummary(label, data, index, series, format);

  return (
    <ChartFrame
      data-slot="line-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={data.length === 0 || series.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showLegend && series.length > 1 ? (
          <ChartLegend
            series={series.map((s, i) => ({
              ...s,
              color: s.comparison ? (s.color ?? "var(--muted-foreground)") : getSeriesColor(i, s.color),
            }))}
            hoveredSeries={hoveredSeries}
            onHoverSeries={setHoveredSeries}
          />
        ) : undefined
      }
      {...props}
    >
      {({ width, height: h }) => {
        const provisionalY = buildLinearYScale(domain, Math.max(40, h - 36), 4);
        const marginLeft = estimateYAxisWidth(getSmartLinearTicks(provisionalY, 4), format);
        const margin = { top: 12, right: 14, bottom: 26, left: marginLeft };
        const innerW = Math.max(1, width - margin.left - margin.right);
        const innerH = Math.max(1, h - margin.top - margin.bottom);

        const yScale = buildLinearYScale(domain, innerH, 4);
        const yTicks = getSmartLinearTicks(yScale, 4).map((value) => ({ value, pos: yScale(value) }));
        const xFor = (i: number) => (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);

        const maxXTicks = Math.max(2, Math.floor(innerW / 64));
        const xTicks = thinTickIndices(data.length, maxXTicks).map((i) => ({
          pos: xFor(i),
          label: readIndexLabel(data[i], index),
        }));

        const curveFactory = getCurve(curve);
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
              {glow ? (
                <defs>
                  <filter id={`${uid}-glow`} x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
              ) : null}

              <g transform={`translate(${margin.left},${margin.top})`}>
                {showGrid ? <ChartGrid width={innerW} height={innerH} yTicks={yTicks} /> : null}

                {series.map((s, si) => {
                  const color = s.comparison ? (s.color ?? "var(--muted-foreground)") : getSeriesColor(si, s.color);
                  const dimmed = hoveredSeries != null && hoveredSeries !== s.key;
                  const pts = data.map((row, di) => ({
                    x: xFor(di),
                    y: yScale(readNumeric(row, s.key)),
                  }));

                  const pathGen = d3Line<(typeof pts)[number]>()
                    .x((p) => p.x)
                    .y((p) => p.y)
                    .curve(curveFactory);
                  const d = data.length > 1 ? pathGen(pts) ?? "" : "";

                  return (
                    <g key={s.key} style={{ opacity: dimmed ? 0.2 : s.comparison ? 0.72 : 1, transition: "opacity 150ms ease" }}>
                      {d ? (
                        <motion.path
                          d={d}
                          fill="none"
                          stroke={color}
                          strokeWidth={s.comparison ? 1.5 : 2}
                          strokeDasharray={s.dashed || s.comparison ? "4 4" : undefined}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          filter={glow && !s.comparison ? `url(#${uid}-glow)` : undefined}
                          initial={reduced ? false : s.dashed || s.comparison ? { opacity: 0 } : { pathLength: 0, opacity: 0.4 }}
                          animate={s.dashed || s.comparison ? { opacity: 1 } : { pathLength: 1, opacity: 1 }}
                          transition={reduced ? instant : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        />
                      ) : null}

                      {(dots || data.length === 1) && !s.comparison
                        ? pts.map((pt, pi) => (
                            <motion.circle
                              key={pi}
                              cx={pt.x}
                              cy={pt.y}
                              r={3}
                              fill="var(--card)"
                              stroke={color}
                              strokeWidth={1.8}
                              initial={reduced ? false : { scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={reduced ? instant : { ...motionPresets.snap, delay: Math.min(0.3, pi * 0.02) }}
                            />
                          ))
                        : null}
                    </g>
                  );
                })}

                {activeIndex != null && activeDatum ? (
                  <ChartCrosshair
                    x={activeX}
                    height={innerH}
                    points={series.map((s, si) => ({
                      y: yScale(readNumeric(activeDatum, s.key)),
                      color: s.comparison ? (s.color ?? "var(--muted-foreground)") : getSeriesColor(si, s.color),
                      dimmed: hoveredSeries != null && hoveredSeries !== s.key,
                    }))}
                  />
                ) : null}

                <ChartAxisY ticks={yTicks} format={format} />
                <ChartAxisX ticks={xTicks} y={innerH} maxLabelChars={innerW < 280 ? 6 : 10} />
              </g>
            </svg>

            <ChartTooltip
              open={activeIndex != null && activeDatum != null}
              x={margin.left + activeX}
              containerWidth={width}
              title={activeLabel}
              entries={series.map((s, si) => ({
                key: s.key,
                label: s.label,
                value: formatChartValue(readNumeric(activeDatum, s.key), format),
                color: s.comparison ? (s.color ?? "var(--muted-foreground)") : getSeriesColor(si, s.color),
                dimmed: hoveredSeries != null && hoveredSeries !== s.key,
              }))}
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
