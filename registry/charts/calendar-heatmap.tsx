"use client";

import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartTooltip } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, mixColor, type ChartFormat } from "@/lib/chart-utils";

export type CalendarDay = {
  /** ISO date string YYYY-MM-DD. */
  date: string;
  value: number;
};

export type CalendarHeatmapProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly CalendarDay[];
  color?: string;
  format?: ChartFormat;
  height?: number;
  label?: string;
  unit?: string;
  showScale?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

const WEEKDAYS = ["", "Mon", "", "Wed", "", "Fri", ""];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parseIsoDay(iso: string) {
  const [y = 2026, m = 1, d = 1] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return { dt, dow: dt.getUTCDay(), month: dt.getUTCMonth(), label: `${MONTHS[dt.getUTCMonth()]} ${d}` };
}

export function CalendarHeatmap({
  data,
  color = getSeriesColor(1),
  format = "number",
  height = 148,
  label = "Calendar activity heatmap",
  unit = "events",
  showScale = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: CalendarHeatmapProps) {
  const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date));
  const maxVal = Math.max(1, ...sorted.map((d) => Math.max(0, d.value)));
  const total = sorted.reduce((s, d) => s + Math.max(0, d.value), 0);

  // Place each day into (weekCol, dowRow) cleanly using UTC day offsets from the first Sunday.
  const firstParsed = sorted[0] ? parseIsoDay(sorted[0].date) : null;
  const startUtcMs = firstParsed ? firstParsed.dt.getTime() - firstParsed.dow * 86_400_000 : 0;

  const positioned = sorted.map((d) => {
    const parsed = parseIsoDay(d.date);
    const dayOffset = Math.max(0, Math.round((parsed.dt.getTime() - startUtcMs) / 86_400_000));
    const week = Math.floor(dayOffset / 7);
    const level =
      d.value <= 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((d.value / maxVal) * 4)));
    return { ...d, week, dow: parsed.dow, month: parsed.month, shortLabel: parsed.label, level };
  });

  const weeks = positioned.length > 0 ? Math.max(...positioned.map((p) => p.week)) + 1 : 0;
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: positioned.length });
  const active = activeIndex != null ? positioned[activeIndex] : undefined;

  const announcement = active ? `${active.shortLabel}: ${formatChartValue(active.value, format)} ${unit}` : "";
  const summary =
    positioned.length > 0
      ? `${label}. ${positioned.length} days totaling ${formatChartValue(total, format)} ${unit}.`
      : `${label}. No activity recorded.`;

  const levelFills = [
    "var(--tray)",
    mixColor(color, 24, "var(--tray)"),
    mixColor(color, 46, "var(--tray)"),
    mixColor(color, 72, "var(--tray)"),
    color,
  ];

  // Collect month headers on first occurrence of each month.
  const monthMarks: { week: number; text: string }[] = [];
  let lastMonth = -1;
  for (const p of positioned) {
    if (p.month !== lastMonth) {
      const prev = monthMarks[monthMarks.length - 1];
      if (!prev || p.week - prev.week >= 3) {
        monthMarks.push({ week: p.week, text: MONTHS[p.month]! });
      }
      lastMonth = p.month;
    }
  }

  return (
    <ChartFrame
      data-slot="calendar-heatmap"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={positioned.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showScale && positioned.length > 0 ? (
          <div className="flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
            <span>
              {formatChartValue(total, format)} {unit}
            </span>
            <div className="flex items-center gap-1.5">
              <span>Less</span>
              <div className="flex gap-0.5" aria-hidden>
                {levelFills.map((fill, i) => (
                  <span key={i} className="size-2.5 rounded-[2px] ring-1 ring-border/40 ring-inset" style={{ backgroundColor: fill }} />
                ))}
              </div>
              <span>More</span>
            </div>
          </div>
        ) : undefined
      }
      {...props}
    >
      {({ width, height: h }) => {
        const margin = { top: 18, right: 4, bottom: 4, left: 30 };
        const innerW = Math.max(40, width - margin.left - margin.right);
        const innerH = Math.max(40, h - margin.top - margin.bottom);
        const gap = 3;
        const cellSize = Math.max(
          5,
          Math.min((innerW - gap * Math.max(0, weeks - 1)) / Math.max(1, weeks), (innerH - gap * 6) / 7),
        );
        const gridW = weeks * cellSize + Math.max(0, weeks - 1) * gap;
        const gridH = 7 * cellSize + 6 * gap;
        const ox = margin.left + Math.max(0, (innerW - gridW) / 2);
        const oy = margin.top + Math.max(0, (innerH - gridH) / 2);

        const activeX = active ? ox + active.week * (cellSize + gap) + cellSize / 2 : 0;
        const activeY = active ? oy + active.dow * (cellSize + gap) : 10;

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
                {monthMarks.map((mk) => (
                  <text key={`${mk.week}-${mk.text}`} x={mk.week * (cellSize + gap)} y={-6} fontSize={11} fill="var(--muted-foreground)">
                    {mk.text}
                  </text>
                ))}

                {WEEKDAYS.map((wd, row) =>
                  wd ? (
                    <text
                      key={wd}
                      x={-6}
                      y={row * (cellSize + gap) + cellSize / 2}
                      dy="0.34em"
                      textAnchor="end"
                      fontSize={11}
                      fill="var(--muted-foreground)"
                    >
                      {wd}
                    </text>
                  ) : null,
                )}

                {positioned.map((cell, i) => {
                  const isActive = activeIndex === i;
                  return (
                    <rect
                      key={cell.date}
                      x={cell.week * (cellSize + gap)}
                      y={cell.dow * (cellSize + gap)}
                      width={cellSize}
                      height={cellSize}
                      rx={Math.min(3, cellSize * 0.25)}
                      fill={levelFills[cell.level]}
                      stroke={isActive ? "var(--foreground)" : "var(--border)"}
                      strokeWidth={isActive ? 1.5 : 0.6}
                      onPointerEnter={() => setActiveIndex(i)}
                      style={{ cursor: "pointer" }}
                    />
                  );
                })}
              </g>
            </svg>

            <ChartTooltip
              open={active != null}
              x={activeX}
              y={Math.min(h - 66, Math.max(4, activeY))}
              containerWidth={width}
              title={active?.shortLabel ?? ""}
              entries={
                active
                  ? [{ key: "v", label: unit, value: formatChartValue(active.value, format), color }]
                  : []
              }
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
