"use client";

import { scaleSqrt } from "d3-scale";
import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartAxisY, ChartFrame, ChartGrid, ChartLegend, ChartTooltip } from "@/lib/chart-frame";
import { buildLinearXScale, buildLinearYScale, computeNumericDomain, getSmartLinearTicks } from "@/lib/chart-scales";
import {
  estimateYAxisWidth,
  formatAxisTick,
  formatChartValue,
  getSeriesColor,
  type ChartFormat,
  type ChartSeries,
} from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type ScatterPoint = {
  id: string;
  label: string;
  x: number;
  y: number;
  size?: number;
  series?: string;
};

export type ScatterChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly ScatterPoint[];
  series?: readonly ChartSeries[];
  xLabel?: string;
  yLabel?: string;
  xFormat?: ChartFormat;
  yFormat?: ChartFormat;
  sizeFormat?: ChartFormat;
  sizeLabel?: string;
  height?: number;
  label?: string;
  showGrid?: boolean;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

export function ScatterChart({
  data,
  series,
  xLabel = "X",
  yLabel = "Y",
  xFormat = "number",
  yFormat = "number",
  sizeFormat = "compact",
  sizeLabel = "Size",
  height = 230,
  label = "Scatter chart",
  showGrid = true,
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: ScatterChartProps) {
  const reduced = useReducedMotion();
  const sorted = [...data].sort((a, b) => a.x - b.x);
  const { activeIndex, setActiveIndex, hoveredSeries, setHoveredSeries, onKeyDown, onFocus, onBlur } =
    useChartInteraction({ count: sorted.length });

  const resolvedSeries: readonly ChartSeries[] =
    series && series.length > 0
      ? series
      : [...new Set(sorted.map((p) => p.series ?? "default"))].map((k) => ({
          key: k,
          label: k === "default" ? label : k,
        }));

  const colorMap = new Map(resolvedSeries.map((s, i) => [s.key, getSeriesColor(i, s.color)]));
  const xDomain = computeNumericDomain(sorted.map((p) => p.x), { zeroBaseline: false, padding: 0.1 });
  const yDomain = computeNumericDomain(sorted.map((p) => p.y), { zeroBaseline: false, padding: 0.12, ceiling: yFormat === "percent" ? 100 : undefined });
  const sizes = sorted.map((p) => p.size).filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  const hasBubbles = sizes.length > 0;
  const rScale = scaleSqrt()
    .domain([Math.min(...(sizes.length ? sizes : [0])), Math.max(...(sizes.length ? sizes : [1]))])
    .range([4.5, 14]);

  const activePoint = activeIndex != null ? sorted[activeIndex] : undefined;
  const announcement = activePoint
    ? `${activePoint.label}: ${xLabel} ${formatChartValue(activePoint.x, xFormat)}, ${yLabel} ${formatChartValue(activePoint.y, yFormat)}${
        activePoint.size != null ? `, ${sizeLabel} ${formatChartValue(activePoint.size, sizeFormat)}` : ""
      }`
    : "";

  const summary =
    sorted.length > 0
      ? `${label}. ${sorted.length} points across ${xLabel} and ${yLabel}.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="scatter-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={sorted.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showLegend && resolvedSeries.length > 1 ? (
          <ChartLegend series={resolvedSeries} hoveredSeries={hoveredSeries} onHoverSeries={setHoveredSeries} />
        ) : undefined
      }
      {...props}
    >
      {({ width, height: h }) => {
        const provisionalY = buildLinearYScale(yDomain, Math.max(40, h - 38), 4);
        const marginLeft = estimateYAxisWidth(getSmartLinearTicks(provisionalY, 4), yFormat);
        const margin = { top: 14, right: 16, bottom: 26, left: marginLeft };
        const innerW = Math.max(1, width - margin.left - margin.right);
        const innerH = Math.max(1, h - margin.top - margin.bottom);

        const xScale = buildLinearXScale(xDomain, innerW, Math.max(3, Math.floor(innerW / 70)));
        const yScale = buildLinearYScale(yDomain, innerH, 4);
        const xTicks = getSmartLinearTicks(xScale, Math.max(3, Math.floor(innerW / 70))).map((value) => ({
          value,
          pos: xScale(value),
        }));
        const yTicks = getSmartLinearTicks(yScale, 4).map((value) => ({ value, pos: yScale(value) }));

        const activeX = activePoint ? xScale(activePoint.x) : 0;
        const activeY = activePoint ? yScale(activePoint.y) : 0;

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
              onPointerLeave={() => setActiveIndex(null)}
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <g transform={`translate(${margin.left},${margin.top})`}>
                {showGrid ? <ChartGrid width={innerW} height={innerH} yTicks={yTicks} xTicks={xTicks} /> : null}

                {activePoint ? (
                  <g pointerEvents="none" aria-hidden="true">
                    <line x1={activeX} x2={activeX} y1={0} y2={innerH} stroke="var(--input)" strokeDasharray="2 3" />
                    <line x1={0} x2={innerW} y1={activeY} y2={activeY} stroke="var(--input)" strokeDasharray="2 3" />
                  </g>
                ) : null}

                {sorted.map((pt, i) => {
                  const seriesKey = pt.series ?? "default";
                  const color = colorMap.get(seriesKey) ?? getSeriesColor(0);
                  const isActive = activeIndex === i;
                  const dimmed =
                    (hoveredSeries != null && hoveredSeries !== seriesKey) ||
                    (activeIndex != null && !isActive);
                  const r = hasBubbles && pt.size != null ? rScale(pt.size) : 4.5;

                  return (
                    <motion.circle
                      key={pt.id}
                      cx={xScale(pt.x)}
                      cy={yScale(pt.y)}
                      r={isActive ? r + 2 : r}
                      fill={color}
                      fillOpacity={hasBubbles ? 0.55 : 0.85}
                      stroke={isActive ? "var(--foreground)" : color}
                      strokeWidth={isActive ? 2 : 1.25}
                      onPointerEnter={() => setActiveIndex(i)}
                      style={{ opacity: dimmed ? 0.25 : 1, transition: "opacity 150ms ease", cursor: "pointer" }}
                      initial={reduced ? false : { opacity: 0, scale: 0 }}
                      animate={{ opacity: dimmed ? 0.25 : 1, scale: 1 }}
                      transition={reduced ? instant : { ...motionPresets.snap, delay: Math.min(0.28, i * 0.015) }}
                    />
                  );
                })}

                <ChartAxisY ticks={yTicks} format={yFormat} />
                <g aria-hidden="true">
                  {xTicks.map((t, i) => (
                    <text
                      key={i}
                      x={t.pos}
                      y={innerH + 16}
                      textAnchor="middle"
                      fontSize={11}
                      fill="var(--muted-foreground)"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {formatAxisTick(t.value, xFormat)}
                    </text>
                  ))}
                </g>
              </g>
            </svg>

            <ChartTooltip
              open={activePoint != null}
              x={margin.left + activeX}
              y={Math.min(h - 90, Math.max(8, margin.top + activeY - 24))}
              containerWidth={width}
              title={activePoint?.label ?? ""}
              entries={
                activePoint
                  ? [
                      {
                        key: "x",
                        label: xLabel,
                        value: formatChartValue(activePoint.x, xFormat),
                        color: colorMap.get(activePoint.series ?? "default") ?? getSeriesColor(0),
                      },
                      {
                        key: "y",
                        label: yLabel,
                        value: formatChartValue(activePoint.y, yFormat),
                        color: colorMap.get(activePoint.series ?? "default") ?? getSeriesColor(0),
                      },
                      ...(activePoint.size != null
                        ? [
                            {
                              key: "size",
                              label: sizeLabel,
                              value: formatChartValue(activePoint.size, sizeFormat),
                              color: colorMap.get(activePoint.series ?? "default") ?? getSeriesColor(0),
                            },
                          ]
                        : []),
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
