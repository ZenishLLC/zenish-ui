"use client";

import { curveBumpX, line as d3Line } from "d3-shape";
import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartAxisX, ChartFrame, ChartLegend, ChartTooltip } from "@/lib/chart-frame";
import { findNearestIndex } from "@/lib/chart-scales";
import { getSeriesColor, thinTickIndices, type ChartSeries } from "@/lib/chart-utils";
import { instant } from "@/lib/motion";

export type BumpPoint = Record<string, string | number>;

export type BumpChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly BumpPoint[];
  series: readonly ChartSeries[];
  index: string;
  height?: number;
  label?: string;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

/** Tracks rank changes across periods using smooth bump curves (1 at top). */
export function BumpChart({
  data,
  series,
  index,
  height = 216,
  label = "Bump chart",
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: BumpChartProps) {
  const reduced = useReducedMotion();
  const { activeIndex, setActiveIndex, hoveredSeries, setHoveredSeries, onKeyDown, onFocus, onBlur } =
    useChartInteraction({ count: data.length });

  const ranks = data.flatMap((row) => series.map((s) => Number(row[s.key] ?? 1)));
  const maxRank = Math.max(series.length, ...ranks.filter(Number.isFinite));

  const activeRow = activeIndex != null ? data[activeIndex] : undefined;
  const activePeriod = activeRow ? String(activeRow[index] ?? "") : "";
  const announcement = activeRow
    ? `${activePeriod}: ${series
        .map((s) => `${s.label} #${Number(activeRow[s.key] ?? 0)}`)
        .join(", ")}`
    : "";

  const summary =
    data.length > 0
      ? `${label}. Rank progression of ${series.length} items across ${data.length} periods.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="bump-chart"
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
        const margin = { top: 14, right: 16, bottom: 26, left: 28 };
        const innerW = Math.max(40, width - margin.left - margin.right);
        const innerH = Math.max(40, h - margin.top - margin.bottom);

        const xFor = (i: number) => (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
        const yFor = (rank: number) =>
          maxRank <= 1 ? innerH / 2 : ((rank - 1) / (maxRank - 1)) * innerH;

        const maxXTicks = Math.max(2, Math.floor(innerW / 54));
        const xTicks = thinTickIndices(data.length, maxXTicks).map((i) => ({
          pos: xFor(i),
          label: String(data[i]?.[index] ?? ""),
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
                {Array.from({ length: maxRank }, (_, ri) => {
                  const rank = ri + 1;
                  const y = yFor(rank);
                  return (
                    <g key={rank} aria-hidden="true">
                      <line x1={0} x2={innerW} y1={y} y2={y} stroke="var(--border)" strokeWidth={1} />
                      <text
                        x={-10}
                        y={y}
                        dy="0.34em"
                        textAnchor="end"
                        fontSize={11}
                        fill="var(--muted-foreground)"
                        style={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        #{rank}
                      </text>
                    </g>
                  );
                })}

                {activeIndex != null ? (
                  <line x1={activeX} x2={activeX} y1={0} y2={innerH} stroke="var(--input)" strokeDasharray="2 3" />
                ) : null}

                {series.map((s, si) => {
                  const color = getSeriesColor(si, s.color);
                  const dimmed = hoveredSeries != null && hoveredSeries !== s.key;
                  const pts = data.map((row, di) => ({
                    x: xFor(di),
                    y: yFor(Math.max(1, Math.min(maxRank, Number(row[s.key] ?? maxRank)))),
                  }));
                  const d =
                    pts.length > 1
                      ? d3Line<(typeof pts)[number]>()
                          .x((p) => p.x)
                          .y((p) => p.y)
                          .curve(curveBumpX)(pts) ?? ""
                      : "";

                  return (
                    <g
                      key={s.key}
                      onPointerEnter={() => setHoveredSeries(s.key)}
                      onPointerLeave={() => setHoveredSeries(null)}
                      style={{ opacity: dimmed ? 0.2 : 1, transition: "opacity 150ms ease", cursor: "pointer" }}
                    >
                      {d ? (
                        <motion.path
                          d={d}
                          fill="none"
                          stroke={color}
                          strokeWidth={hoveredSeries === s.key ? 3 : 2.25}
                          strokeLinecap="round"
                          initial={reduced ? false : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={reduced ? instant : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                        />
                      ) : null}
                      {pts.map((pt, di) => (
                        <circle
                          key={di}
                          cx={pt.x}
                          cy={pt.y}
                          r={activeIndex === di ? 4.5 : 3.2}
                          fill={activeIndex === di ? color : "var(--card)"}
                          stroke={color}
                          strokeWidth={1.8}
                        />
                      ))}
                    </g>
                  );
                })}

                <ChartAxisX ticks={xTicks} y={innerH} maxLabelChars={innerW < 280 ? 5 : 8} />
              </g>
            </svg>

            <ChartTooltip
              open={activeRow != null}
              x={margin.left + activeX}
              containerWidth={width}
              title={activePeriod}
              entries={series
                .map((s, si) => ({
                  key: s.key,
                  label: s.label,
                  rank: Number(activeRow?.[s.key] ?? 0),
                  value: `#${Number(activeRow?.[s.key] ?? 0)}`,
                  color: getSeriesColor(si, s.color),
                  dimmed: hoveredSeries != null && hoveredSeries !== s.key,
                }))
                .sort((a, b) => a.rank - b.rank)}
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
