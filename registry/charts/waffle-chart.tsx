"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartLegend, ChartTooltip } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, type ChartFormat } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type WaffleSlice = {
  key: string;
  label: string;
  value: number;
  color?: string;
};

export type WaffleChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly WaffleSlice[];
  rows?: number;
  columns?: number;
  format?: ChartFormat;
  height?: number;
  label?: string;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

export function WaffleChart({
  data,
  rows = 10,
  columns = 10,
  format = "compact",
  height = 200,
  label = "Waffle chart",
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: WaffleChartProps) {
  const reduced = useReducedMotion();
  const positive = data.filter((d) => Number.isFinite(d.value) && d.value > 0);
  const total = positive.reduce((s, d) => s + d.value, 0);
  const totalCells = rows * columns;

  // Largest-remainder allocation guarantees exact cell sum = totalCells.
  const exact = positive.map((d) => (total > 0 ? (d.value / total) * totalCells : 0));
  const counts = exact.map((e) => Math.floor(e));
  let remainder = totalCells - counts.reduce((a, b) => a + b, 0);
  const order = exact
    .map((e, i) => ({ i, frac: e - Math.floor(e) }))
    .sort((a, b) => b.frac - a.frac);
  for (let k = 0; k < remainder && k < order.length; k++) {
    counts[order[k]!.i] = (counts[order[k]!.i] ?? 0) + 1;
  }

  const cells: { sliceIndex: number; key: string; color: string }[] = [];
  positive.forEach((slice, si) => {
    const color = getSeriesColor(si, slice.color);
    const n = counts[si] ?? 0;
    for (let c = 0; c < n; c++) {
      cells.push({ sliceIndex: si, key: slice.key, color });
    }
  });

  const { activeIndex, setActiveIndex, hoveredSeries, setHoveredSeries, onKeyDown, onFocus, onBlur } =
    useChartInteraction({ count: positive.length });

  const resolvedIndex =
    activeIndex ?? (hoveredSeries != null ? positive.findIndex((d) => d.key === hoveredSeries) : -1);
  const activeSlice = resolvedIndex >= 0 ? positive[resolvedIndex] : undefined;

  const announcement = activeSlice
    ? `${activeSlice.label}: ${formatChartValue(activeSlice.value, format)} (${total > 0 ? ((activeSlice.value / total) * 100).toFixed(1) : "0"}%)`
    : "";

  const summary =
    positive.length > 0
      ? `${label}. ${positive.map((d) => `${d.label} ${Math.round((d.value / total) * 100)}%`).join(", ")}.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="waffle-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={positive.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showLegend ? (
          <ChartLegend
            series={positive.map((d, i) => ({
              key: d.key,
              label: `${d.label} (${total > 0 ? Math.round((d.value / total) * 100) : 0}%)`,
              color: getSeriesColor(i, d.color),
            }))}
            hoveredSeries={activeSlice?.key ?? hoveredSeries}
            onHoverSeries={(key) => {
              setHoveredSeries(key);
              if (key == null) setActiveIndex(null);
            }}
          />
        ) : undefined
      }
      {...props}
    >
      {({ width, height: h }) => {
        const gap = 3.5;
        const cellSize = Math.max(8, Math.min((width - gap * (columns - 1)) / columns, (h - gap * (rows - 1)) / rows));
        const gridW = cellSize * columns + gap * (columns - 1);
        const gridH = cellSize * rows + gap * (rows - 1);
        const ox = (width - gridW) / 2;
        const oy = (h - gridH) / 2;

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
              <g transform={`translate(${ox},${oy})`}>
                {cells.map((cell, idx) => {
                  const col = idx % columns;
                  const row = Math.floor(idx / columns);
                  const isDimmed = resolvedIndex >= 0 && resolvedIndex !== cell.sliceIndex;
                  return (
                    <motion.rect
                      key={idx}
                      x={col * (cellSize + gap)}
                      y={row * (cellSize + gap)}
                      width={cellSize}
                      height={cellSize}
                      rx={Math.min(4, cellSize * 0.25)}
                      fill={cell.color}
                      onPointerEnter={() => setActiveIndex(cell.sliceIndex)}
                      style={{ opacity: isDimmed ? 0.2 : 0.92, transition: "opacity 150ms ease", cursor: "pointer" }}
                      initial={reduced ? false : { opacity: 0, scale: 0.75 }}
                      animate={{ opacity: isDimmed ? 0.2 : 0.92, scale: 1 }}
                      transition={reduced ? instant : { ...motionPresets.snap, delay: Math.min(0.28, (row + col) * 0.012) }}
                    />
                  );
                })}
              </g>
            </svg>

            <ChartTooltip
              open={activeSlice != null}
              x={width / 2}
              y={10}
              containerWidth={width}
              title={activeSlice?.label ?? ""}
              entries={
                activeSlice
                  ? [
                      {
                        key: activeSlice.key,
                        label: "Value",
                        value: formatChartValue(activeSlice.value, format),
                        color: getSeriesColor(resolvedIndex, activeSlice.color),
                      },
                      {
                        key: "share",
                        label: "Share",
                        value: `${total > 0 ? ((activeSlice.value / total) * 100).toFixed(1) : "0"}%`,
                        color: getSeriesColor(resolvedIndex, activeSlice.color),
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
