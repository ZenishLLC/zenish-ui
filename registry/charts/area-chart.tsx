"use client";

import { area as d3Area, curveLinear, curveMonotoneX, curveStepAfter, line as d3Line } from "d3-shape";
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
  ChartPatternDefs,
  ChartTooltip,
} from "@/lib/chart-frame";
import { buildLinearYScale, computeNumericDomain, computeStackedDomain, findNearestIndex, getSmartLinearTicks } from "@/lib/chart-scales";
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

export type AreaFill = "gradient" | "solid" | "hatched" | "dotted" | "lines";

export type AreaChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly ChartDatum[];
  series: readonly ChartSeries[];
  index: string;
  format?: ChartFormat;
  height?: number;
  label?: string;
  fill?: AreaFill;
  stacked?: boolean;
  percent?: boolean;
  curve?: "smooth" | "linear" | "step";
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

export function AreaChart({
  data,
  series,
  index,
  format = "number",
  height = 220,
  label = "Area chart",
  fill = "gradient",
  stacked = false,
  percent = false,
  curve = "smooth",
  showGrid = true,
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: AreaChartProps) {
  const uid = useId().replace(/:/g, "");
  const reduced = useReducedMotion();
  const effectiveStack = stacked || percent;
  const effectiveFormat: ChartFormat = percent ? "percent" : format;
  const { activeIndex, setActiveIndex, hoveredSeries, setHoveredSeries, onKeyDown, onFocus, onBlur } =
    useChartInteraction({ count: data.length });

  const keys = series.map((s) => s.key);
  const rows = data.map((row) => {
    const raw = keys.map((k) => readNumeric(row, k));
    if (!percent) return raw;
    const total = raw.reduce((sum, v) => sum + Math.max(0, v), 0);
    return total > 0 ? raw.map((v) => (Math.max(0, v) / total) * 100) : raw.map(() => 0);
  });

  const stackedBounds = rows.map((vals) => {
    let posAcc = 0;
    let negAcc = 0;
    return vals.map((v) => {
      if (!effectiveStack) return { y0: 0, y1: v };
      if (v >= 0) {
        const y0 = posAcc;
        posAcc += v;
        return { y0, y1: posAcc };
      }
      const y0 = negAcc;
      negAcc += v;
      return { y0, y1: negAcc };
    });
  });

  const domain = effectiveStack
    ? computeStackedDomain(data, keys, { percent })
    : computeNumericDomain(rows.flat(), { zeroBaseline: true });

  const activeDatum = activeIndex != null ? data[activeIndex] : undefined;
  const activeLabel = readIndexLabel(activeDatum, index);
  const activeVals = activeIndex != null ? rows[activeIndex] : undefined;
  const announcement =
    activeIndex != null && activeVals
      ? `${activeLabel}: ${series.map((s, i) => `${s.label} ${formatChartValue(activeVals[i] ?? 0, effectiveFormat)}`).join(", ")}`
      : "";

  const summary = buildDataSummary(label, data, index, series, effectiveFormat);

  return (
    <ChartFrame
      data-slot="area-chart"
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
          <ChartLegend series={series} hoveredSeries={hoveredSeries} onHoverSeries={setHoveredSeries} />
        ) : undefined
      }
      {...props}
    >
      {({ width, height: h }) => {
        const provisionalY = buildLinearYScale(domain, Math.max(40, h - 36), 4);
        const yTickValues = getSmartLinearTicks(provisionalY, 4);
        const marginLeft = estimateYAxisWidth(yTickValues, effectiveFormat);
        const margin = { top: 10, right: 12, bottom: 26, left: marginLeft };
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
        const zeroY = yScale(Math.max(yScale.domain()[0] ?? 0, Math.min(0, yScale.domain()[1] ?? 0)));

        const fillFor = (i: number, color: string) => {
          if (fill === "solid") return color;
          if (fill === "hatched") return `url(#${uid}-hatched-${i})`;
          if (fill === "dotted") return `url(#${uid}-dotted-${i})`;
          if (fill === "lines") return `url(#${uid}-lines-${i})`;
          return `url(#${uid}-grad-${i})`;
        };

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
              <ChartPatternDefs idPrefix={uid} series={series} />
              <g transform={`translate(${margin.left},${margin.top})`}>
                {showGrid ? <ChartGrid width={innerW} height={innerH} yTicks={yTicks} /> : null}

                <motion.g
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={reduced ? instant : { ...motionPresets.settle, opacity: { duration: 0.28 } }}
                >
                  {series.map((s, si) => {
                    const color = getSeriesColor(si, s.color);
                    const dimmed = hoveredSeries != null && hoveredSeries !== s.key;
                    const pts = stackedBounds.map((row, di) => ({
                      x: xFor(di),
                      y0: effectiveStack ? yScale(row[si]?.y0 ?? 0) : zeroY,
                      y1: yScale(row[si]?.y1 ?? 0),
                    }));

                    const areaGen = d3Area<(typeof pts)[number]>()
                      .x((p) => p.x)
                      .y0((p) => p.y0)
                      .y1((p) => p.y1)
                      .curve(curveFactory);
                    const lineGen = d3Line<(typeof pts)[number]>()
                      .x((p) => p.x)
                      .y((p) => p.y1)
                      .curve(curveFactory);

                    const areaPath = data.length > 1 ? areaGen(pts) ?? "" : "";
                    const linePath = data.length > 1 ? lineGen(pts) ?? "" : "";

                    return (
                      <g
                        key={s.key}
                        style={{ opacity: dimmed ? 0.2 : 1, transition: "opacity 150ms ease" }}
                      >
                        {areaPath ? (
                          <path
                            d={areaPath}
                            fill={fillFor(si, color)}
                            fillOpacity={fill === "solid" ? 0.22 : 1}
                          />
                        ) : null}
                        {linePath ? (
                          <path d={linePath} fill="none" stroke={color} strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" />
                        ) : pts[0] ? (
                          <circle cx={pts[0].x} cy={pts[0].y1} r={4} fill={color} />
                        ) : null}
                      </g>
                    );
                  })}
                </motion.g>

                {activeIndex != null ? (
                  <ChartCrosshair
                    x={activeX}
                    height={innerH}
                    points={series.map((s, si) => ({
                      y: yScale(stackedBounds[activeIndex]?.[si]?.y1 ?? 0),
                      color: getSeriesColor(si, s.color),
                      dimmed: hoveredSeries != null && hoveredSeries !== s.key,
                    }))}
                  />
                ) : null}

                <ChartAxisY ticks={yTicks} format={effectiveFormat} />
                <ChartAxisX ticks={xTicks} y={innerH} maxLabelChars={innerW < 280 ? 6 : 10} />
              </g>
            </svg>

            <ChartTooltip
              open={activeIndex != null && activeVals != null}
              x={margin.left + activeX}
              containerWidth={width}
              title={activeLabel}
              entries={series.map((s, si) => ({
                key: s.key,
                label: s.label,
                value: formatChartValue(activeVals?.[si] ?? 0, effectiveFormat),
                color: getSeriesColor(si, s.color),
                dimmed: hoveredSeries != null && hoveredSeries !== s.key,
              }))}
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
