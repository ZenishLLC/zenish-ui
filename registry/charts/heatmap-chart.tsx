"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartTooltip } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, mixColor, thinTickIndices, truncateLabel, type ChartFormat } from "@/lib/chart-utils";
import { instant } from "@/lib/motion";

export type HeatmapCell = {
  row: string;
  col: string;
  value: number;
};

export type HeatmapChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly HeatmapCell[];
  rows?: readonly string[];
  columns?: readonly string[];
  color?: string;
  format?: ChartFormat;
  height?: number;
  label?: string;
  showScale?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

export function HeatmapChart({
  data,
  rows,
  columns,
  color = getSeriesColor(0),
  format = "number",
  height = 212,
  label = "Heatmap",
  showScale = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: HeatmapChartProps) {
  const reduced = useReducedMotion();
  const rowList = rows ? [...rows] : [...new Set(data.map((d) => d.row))];
  const colList = columns ? [...columns] : [...new Set(data.map((d) => d.col))];
  const lookup = new Map(data.map((d) => [`${d.row}::${d.col}`, d.value]));

  const flat = rowList.flatMap((r, ri) =>
    colList.map((c, ci) => ({
      row: r,
      col: c,
      ri,
      ci,
      value: lookup.get(`${r}::${c}`) ?? 0,
    })),
  );

  const vals = flat.map((c) => c.value);
  const minVal = vals.length ? Math.min(...vals) : 0;
  const maxVal = vals.length ? Math.max(...vals) : 1;
  const span = maxVal > minVal ? maxVal - minVal : 1;

  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: flat.length });
  const activeCell = activeIndex != null ? flat[activeIndex] : undefined;

  const announcement = activeCell
    ? `${activeCell.row}, ${activeCell.col}: ${formatChartValue(activeCell.value, format)}`
    : "";

  const summary =
    flat.length > 0
      ? `${label}. ${rowList.length} rows by ${colList.length} columns. Values range from ${formatChartValue(minVal, format)} to ${formatChartValue(maxVal, format)}.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="heatmap-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={flat.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showScale && flat.length > 0 ? (
          <div className="flex items-center justify-end gap-2 text-[11px] text-muted-foreground tabular-nums">
            <span>{formatChartValue(minVal, format)}</span>
            <div className="flex gap-0.5" aria-hidden>
              {[8, 28, 48, 70, 92].map((pct) => (
                <span key={pct} className="size-2.5 rounded-[3px]" style={{ backgroundColor: mixColor(color, pct, "var(--tray)") }} />
              ))}
            </div>
            <span>{formatChartValue(maxVal, format)}</span>
          </div>
        ) : undefined
      }
      {...props}
    >
      {({ width, height: h }) => {
        const longestRow = rowList.reduce((m, r) => Math.max(m, Math.min(8, r.length)), 3);
        const marginLeft = Math.min(64, Math.max(36, Math.ceil(longestRow * 6.8) + 10));
        const margin = { top: 8, right: 6, bottom: 22, left: marginLeft };
        const innerW = Math.max(20, width - margin.left - margin.right);
        const innerH = Math.max(20, h - margin.top - margin.bottom);
        const gap = 3;
        const cellW = Math.max(4, (innerW - gap * Math.max(0, colList.length - 1)) / Math.max(1, colList.length));
        const cellH = Math.max(4, (innerH - gap * Math.max(0, rowList.length - 1)) / Math.max(1, rowList.length));

        const maxColLabels = Math.max(2, Math.floor(innerW / 38));
        const visibleColIdx = new Set(thinTickIndices(colList.length, maxColLabels));

        const activeX = activeCell ? margin.left + activeCell.ci * (cellW + gap) + cellW / 2 : 0;
        const activeY = activeCell ? margin.top + activeCell.ri * (cellH + gap) : 10;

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
                {flat.map((cell, idx) => {
                  const t = (cell.value - minVal) / span;
                  const pct = Math.round(8 + t * 84);
                  const x = cell.ci * (cellW + gap);
                  const y = cell.ri * (cellH + gap);
                  const isActive = activeIndex === idx;

                  return (
                    <motion.rect
                      key={`${cell.ri}-${cell.ci}`}
                      x={x}
                      y={y}
                      width={cellW}
                      height={cellH}
                      rx={Math.min(4, cellW / 3, cellH / 3)}
                      fill={mixColor(color, pct, "var(--tray)")}
                      stroke={isActive ? "var(--foreground)" : "none"}
                      strokeWidth={isActive ? 1.5 : 0}
                      onPointerEnter={() => setActiveIndex(idx)}
                      style={{ cursor: "pointer" }}
                      initial={reduced ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={reduced ? instant : { duration: 0.28, delay: Math.min(0.24, (cell.ri + cell.ci) * 0.01) }}
                    />
                  );
                })}

                {rowList.map((r, ri) => (
                  <text
                    key={r}
                    x={-8}
                    y={ri * (cellH + gap) + cellH / 2}
                    dy="0.34em"
                    textAnchor="end"
                    fontSize={11}
                    fill="var(--muted-foreground)"
                  >
                    {truncateLabel(r, 8)}
                  </text>
                ))}

                {colList.map((c, ci) =>
                  visibleColIdx.has(ci) ? (
                    <text
                      key={c}
                      x={ci * (cellW + gap) + cellW / 2}
                      y={innerH + 15}
                      textAnchor="middle"
                      fontSize={11}
                      fill="var(--muted-foreground)"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {truncateLabel(c, 5)}
                    </text>
                  ) : null,
                )}
              </g>
            </svg>

            <ChartTooltip
              open={activeCell != null}
              x={activeX}
              y={Math.min(h - 70, Math.max(8, activeY))}
              containerWidth={width}
              title={`${activeCell?.row ?? ""} · ${activeCell?.col ?? ""}`}
              entries={
                activeCell
                  ? [
                      {
                        key: "val",
                        label: "Value",
                        value: formatChartValue(activeCell.value, format),
                        color,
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
