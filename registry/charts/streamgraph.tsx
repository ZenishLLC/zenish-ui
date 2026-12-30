"use client";

import { area as d3Area, curveCatmullRom } from "d3-shape";
import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartAxisX, ChartCrosshair, ChartFrame, ChartLegend, ChartTooltip } from "@/lib/chart-frame";
import { buildLinearYScale, findNearestIndex } from "@/lib/chart-scales";
import {
  buildDataSummary,
  formatChartValue,
  getSeriesColor,
  readIndexLabel,
  readNumeric,
  thinTickIndices,
  type ChartDatum,
  type ChartFormat,
  type ChartSeries,
} from "@/lib/chart-utils";
import { instant } from "@/lib/motion";

export type StreamgraphProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly ChartDatum[];
  series: readonly ChartSeries[];
  index: string;
  format?: ChartFormat;
  height?: number;
  label?: string;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

/** Centered silhouette stacked area chart for organic flow across categories. */
export function Streamgraph({
  data,
  series,
  index,
  format = "compact",
  height = 212,
  label = "Streamgraph",
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: StreamgraphProps) {
  const reduced = useReducedMotion();
  const { activeIndex, setActiveIndex, hoveredSeries, setHoveredSeries, onKeyDown, onFocus, onBlur } =
    useChartInteraction({ count: data.length });

  // Silhouette offset centers each column symmetrically around zero.
  const bands = data.map((row) => {
    const vals = series.map((s) => Math.max(0, readNumeric(row, s.key)));
    const sum = vals.reduce((a, b) => a + b, 0);
    let cursor = -sum / 2;
    return vals.map((v) => {
      const y0 = cursor;
      cursor += v;
      return { y0, y1: cursor, v };
    });
  });

  const maxHalf = Math.max(1, ...bands.flatMap((r) => r.map((c) => Math.max(Math.abs(c.y0), Math.abs(c.y1)))));
  const domain: [number, number] = [-maxHalf * 1.08, maxHalf * 1.08];

  const activeDatum = activeIndex != null ? data[activeIndex] : undefined;
  const activeLabel = readIndexLabel(activeDatum, index);
  const announcement =
    activeDatum != null
      ? `${activeLabel}: ${series.map((s) => `${s.label} ${formatChartValue(readNumeric(activeDatum, s.key), format)}`).join(", ")}`
      : "";
  const summary = buildDataSummary(label, data, index, series, format);

  return (
    <ChartFrame
      data-slot="streamgraph"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={data.length === 0 || series.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showLegend ? (
          <ChartLegend series={series} hoveredSeries={hoveredSeries} onHoverSeries={setHoveredSeries} />
        ) : undefined
      }
      {...props}
    >
      {({ width, height: h }) => {
        const margin = { top: 8, right: 10, bottom: 24, left: 10 };
        const innerW = Math.max(20, width - margin.left - margin.right);
        const innerH = Math.max(20, h - margin.top - margin.bottom);

        const xFor = (i: number) => (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
        const yScale = buildLinearYScale(domain, innerH, 3);
        const maxXTicks = Math.max(2, Math.floor(innerW / 58));
        const xTicks = thinTickIndices(data.length, maxXTicks).map((i) => ({
          pos: xFor(i),
          label: readIndexLabel(data[i], index),
        }));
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
                {series.map((s, si) => {
                  const color = getSeriesColor(si, s.color);
                  const dimmed = hoveredSeries != null && hoveredSeries !== s.key;
                  const pts = bands.map((row, di) => ({
                    x: xFor(di),
                    y0: yScale(row[si]?.y0 ?? 0),
                    y1: yScale(row[si]?.y1 ?? 0),
                  }));
                  const d =
                    pts.length > 1
                      ? d3Area<(typeof pts)[number]>()
                          .x((p) => p.x)
                          .y0((p) => p.y0)
                          .y1((p) => p.y1)
                          .curve(curveCatmullRom.alpha(0.5))(pts) ?? ""
                      : "";

                  return (
                    <motion.path
                      key={s.key}
                      d={d}
                      fill={color}
                      fillOpacity={0.86}
                      stroke="var(--card)"
                      strokeWidth={0.75}
                      onPointerEnter={() => setHoveredSeries(s.key)}
                      onPointerLeave={() => setHoveredSeries(null)}
                      style={{ opacity: dimmed ? 0.2 : 1, transition: "opacity 150ms ease", cursor: "pointer" }}
                      initial={reduced ? false : { opacity: 0 }}
                      animate={{ opacity: dimmed ? 0.2 : 1 }}
                      transition={reduced ? instant : { duration: 0.45, delay: si * 0.04 }}
                    />
                  );
                })}

                {activeIndex != null ? <ChartCrosshair x={activeX} height={innerH} /> : null}
                <ChartAxisX ticks={xTicks} y={innerH} maxLabelChars={innerW < 280 ? 5 : 9} />
              </g>
            </svg>

            <ChartTooltip
              open={activeDatum != null}
              x={margin.left + activeX}
              containerWidth={width}
              title={activeLabel}
              entries={series.map((s, si) => ({
                key: s.key,
                label: s.label,
                value: formatChartValue(readNumeric(activeDatum, s.key), format),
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
