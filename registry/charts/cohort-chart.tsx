"use client";

import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartTooltip } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, mixColor, truncateLabel } from "@/lib/chart-utils";

export type CohortRow = {
  cohort: string;
  size: number;
  /** Retention percentages (0..100) for each successive period. */
  retention: readonly number[];
};

export type CohortChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly CohortRow[];
  periodLabels?: readonly string[];
  color?: string;
  height?: number;
  label?: string;
  loading?: boolean;
  emptyMessage?: string;
};

/** Retention cohort triangle shaded softly so tabular percentages always read cleanly. */
export function CohortChart({
  data,
  periodLabels,
  color = getSeriesColor(0),
  height = 204,
  label = "Cohort retention chart",
  loading = false,
  emptyMessage,
  className,
  ...props
}: CohortChartProps) {
  const maxCols = Math.max(0, ...data.map((r) => r.retention.length));
  const cols =
    periodLabels && periodLabels.length >= maxCols
      ? periodLabels.slice(0, maxCols)
      : Array.from({ length: maxCols }, (_, i) => `W${i}`);

  const cells = data.flatMap((row, ri) =>
    row.retention.map((pct, ci) => ({
      ri,
      ci,
      cohort: row.cohort,
      size: row.size,
      period: cols[ci] ?? `P${ci}`,
      pct: Math.max(0, Math.min(100, pct)),
    })),
  );

  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: cells.length });
  const active = activeIndex != null ? cells[activeIndex] : undefined;

  const announcement = active
    ? `${active.cohort}, ${active.period}: ${active.pct.toFixed(0)}% retained (${Math.round((active.size * active.pct) / 100)} of ${active.size})`
    : "";

  const summary =
    data.length > 0
      ? `${label}. ${data.length} cohorts tracked across up to ${maxCols} periods.`
      : `${label}. No cohort data available.`;

  return (
    <ChartFrame
      data-slot="cohort-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={data.length === 0 || maxCols === 0}
      emptyMessage={emptyMessage}
      className={className}
      {...props}
    >
      {({ width, height: h }) => {
        const labelW = width < 310 ? 52 : 66;
        const margin = { top: 22, right: 4, bottom: 4, left: labelW };
        const innerW = Math.max(40, width - margin.left - margin.right);
        const innerH = Math.max(40, h - margin.top - margin.bottom);
        const gap = 3;
        const cellW = Math.max(18, (innerW - gap * Math.max(0, maxCols - 1)) / Math.max(1, maxCols));
        const cellH = Math.max(18, (innerH - gap * Math.max(0, data.length - 1)) / Math.max(1, data.length));
        const showNumbers = cellW >= 30 && cellH >= 20;

        const activeX = active ? margin.left + active.ci * (cellW + gap) + cellW / 2 : 0;
        const activeY = active ? margin.top + active.ri * (cellH + gap) : 10;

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
                {cols.map((col, ci) => (
                  <text
                    key={col}
                    x={ci * (cellW + gap) + cellW / 2}
                    y={-8}
                    textAnchor="middle"
                    fontSize={11}
                    fontWeight={500}
                    fill="var(--muted-foreground)"
                  >
                    {col}
                  </text>
                ))}

                {data.map((row, ri) => (
                  <text
                    key={row.cohort}
                    x={-8}
                    y={ri * (cellH + gap) + cellH / 2}
                    dy="0.34em"
                    textAnchor="end"
                    fontSize={11}
                    fill="var(--muted-foreground)"
                  >
                    {truncateLabel(row.cohort, width < 310 ? 6 : 8)}
                  </text>
                ))}

                {cells.map((cell, idx) => {
                  const x = cell.ci * (cellW + gap);
                  const y = cell.ri * (cellH + gap);
                  const isActive = activeIndex === idx;
                  // Keep surface tint <= 34% so var(--foreground) ink stays high contrast in light & dark.
                  const tint = Math.round(6 + (cell.pct / 100) * 28);
                  return (
                    <g
                      key={`${cell.ri}-${cell.ci}`}
                      onPointerEnter={() => setActiveIndex(idx)}
                      style={{ cursor: "pointer" }}
                    >
                      <rect
                        x={x}
                        y={y}
                        width={cellW}
                        height={cellH}
                        rx={5}
                        fill={mixColor(color, tint, "var(--tray)")}
                        stroke={isActive ? color : "var(--border)"}
                        strokeWidth={isActive ? 1.5 : 0.75}
                      />
                      {showNumbers ? (
                        <text
                          x={x + cellW / 2}
                          y={y + cellH / 2}
                          dy="0.34em"
                          textAnchor="middle"
                          fontSize={11}
                          fontWeight={cell.ci === 0 ? 600 : 500}
                          fill="var(--foreground)"
                          style={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {Math.round(cell.pct)}%
                        </text>
                      ) : null}
                    </g>
                  );
                })}
              </g>
            </svg>

            <ChartTooltip
              open={active != null}
              x={activeX}
              y={Math.min(h - 76, Math.max(4, activeY))}
              containerWidth={width}
              title={`${active?.cohort ?? ""} · ${active?.period ?? ""}`}
              entries={
                active
                  ? [
                      { key: "ret", label: "Retained", value: `${active.pct.toFixed(1)}%`, color },
                      {
                        key: "users",
                        label: "Active",
                        value: `${formatChartValue(Math.round((active.size * active.pct) / 100), "compact")} / ${formatChartValue(active.size, "compact")}`,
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
