"use client";

import type { ComponentProps, ReactNode } from "react";
import { useChartSize } from "@/hooks/use-chart-size";
import {
  estimateYAxisWidth,
  formatAxisTick,
  getSeriesColor,
  mixColor,
  truncateLabel,
  type ChartFormat,
  type ChartSeries,
} from "@/lib/chart-utils";
import { cn } from "@/lib/utils";

export type ChartFrameProps = Omit<ComponentProps<"figure">, "children"> & {
  /** Accessible name for the chart figure. */
  label: string;
  /** Screen-reader summary describing trend, range and endpoints. */
  summary?: string;
  /** Live announcement read when inspecting points via keyboard. */
  announcement?: string;
  /** Chart drawing area height in pixels. */
  height?: number;
  loading?: boolean;
  empty?: boolean;
  emptyMessage?: string;
  legend?: ReactNode;
  legendPosition?: "top" | "bottom";
  children: (size: { width: number; height: number }) => ReactNode;
};

/**
 * Responsive shell shared by every Zenish chart: preserves height during loading
 * and empty states, announces keyboard inspection, and frames an optional legend.
 */
export function ChartFrame({
  label,
  summary,
  announcement,
  height = 220,
  loading = false,
  empty = false,
  emptyMessage = "No data to display.",
  legend,
  legendPosition = "top",
  className,
  children,
  ...props
}: ChartFrameProps) {
  const { ref, width } = useChartSize(height);

  return (
    <figure
      data-slot="chart"
      aria-label={label}
      className={cn("relative flex w-full min-w-0 flex-col gap-3", className)}
      {...props}
    >
      {summary ? <figcaption className="sr-only">{summary}</figcaption> : null}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement ?? ""}
      </div>

      {legend && legendPosition === "top" ? legend : null}

      <div ref={ref} className="relative w-full min-w-0 select-none" style={{ height }}>
        <div className="absolute inset-0">
          {loading ? (
            <div
              role="status"
              aria-label={`Loading ${label}`}
              className="flex h-full w-full flex-col justify-between rounded-xl border border-border bg-tray/60 p-3.5"
            >
              <div className="h-3 w-24 animate-pulse rounded bg-foreground/[0.08]" />
              <div className="flex flex-1 items-end gap-2 pt-4">
                {[42, 68, 54, 82, 64, 76, 58].map((pct, i) => (
                  <div
                    key={i}
                    className="flex-1 animate-pulse rounded-t bg-foreground/[0.07]"
                    style={{ height: `${pct}%` }}
                  />
                ))}
              </div>
              <div className="mt-2 h-2.5 w-full animate-pulse rounded bg-foreground/[0.06]" />
            </div>
          ) : empty ? (
            <div
              role="status"
              className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-tray/40 px-4 text-center"
            >
              <span className="text-[13px] font-medium text-foreground">{emptyMessage}</span>
              <span className="text-xs text-muted-foreground">Adjust filters or add records to see values.</span>
            </div>
          ) : (
            children({ width, height })
          )}
        </div>
      </div>

      {legend && legendPosition === "bottom" ? legend : null}
    </figure>
  );
}

export type ChartLegendProps = {
  series: readonly ChartSeries[];
  hoveredSeries?: string | null;
  onHoverSeries?: (key: string | null) => void;
  className?: string;
};

/** Interactive legend whose hover/focus dims unrelated series in the chart. */
export function ChartLegend({ series, hoveredSeries, onHoverSeries, className }: ChartLegendProps) {
  if (series.length === 0) return null;
  return (
    <div
      data-slot="chart-legend"
      className={cn("flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-muted-foreground", className)}
    >
      {series.map((item, i) => {
        const color = getSeriesColor(i, item.color);
        const dimmed = hoveredSeries != null && hoveredSeries !== item.key;
        return (
          <button
            key={item.key}
            type="button"
            onPointerEnter={() => onHoverSeries?.(item.key)}
            onPointerLeave={() => onHoverSeries?.(null)}
            onFocus={() => onHoverSeries?.(item.key)}
            onBlur={() => onHoverSeries?.(null)}
            className={cn(
              "inline-flex cursor-default items-center gap-1.5 rounded-sm py-0.5 text-xs font-medium text-foreground transition-opacity duration-150 outline-none",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              dimmed && "opacity-40",
            )}
          >
            <span className="size-2 shrink-0 rounded-[2.5px]" style={{ backgroundColor: color }} aria-hidden />
            <span className="text-muted-foreground">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export type ChartKeyRow = { key: string; label: string; value: string; note?: string; color: string };

/** Names and values beside a round chart, where a legend on top would leave half the card empty. */
export function ChartKey({ rows, activeKey, onActive }: { rows: readonly ChartKeyRow[]; activeKey?: string | null; onActive?: (index: number | null) => void }) {
  return (
    <ul data-slot="chart-key" onPointerLeave={() => onActive?.(null)} className="flex min-w-0 flex-1 flex-col divide-y divide-border text-[13px]">
      {rows.map((row, i) => (
        <li key={row.key} onPointerEnter={() => onActive?.(i)} className={cn("flex items-center gap-2 py-2 transition-opacity duration-150", activeKey != null && activeKey !== row.key && "opacity-45")}>
          <span className="size-2 shrink-0 rounded-[2.5px]" style={{ backgroundColor: row.color }} aria-hidden />
          <span className="min-w-0 flex-1 truncate">{row.label}</span>
          <span className="font-medium tabular-nums">{row.value}</span>
          {row.note ? <span className="min-w-8 text-end text-muted-foreground tabular-nums">{row.note}</span> : null}
        </li>
      ))}
    </ul>
  );
}

export type ChartTooltipEntry = {
  key: string;
  label: string;
  value: string;
  color: string;
  dimmed?: boolean;
};

export type ChartTooltipProps = {
  open: boolean;
  x: number;
  y?: number;
  containerWidth: number;
  title: string;
  entries: readonly ChartTooltipEntry[];
  footer?: string;
};

/** Floating popover card that flips side cleanly before hitting container edges. */
export function ChartTooltip({ open, x, y = 10, containerWidth, title, entries, footer }: ChartTooltipProps) {
  if (!open || entries.length === 0) return null;
  const placeLeft = x > containerWidth * 0.58;
  const clampedX = Math.max(12, Math.min(containerWidth - 12, x));

  return (
    <div
      data-slot="chart-tooltip"
      role="presentation"
      className="pointer-events-none absolute z-20 min-w-36 max-w-52 rounded-lg border border-border bg-popover px-3 py-2.5 text-xs text-popover-foreground shadow-lg transition-[left,top,opacity] duration-100 ease-out"
      style={{
        top: Math.max(6, y),
        left: clampedX,
        transform: placeLeft ? "translateX(calc(-100% - 10px))" : "translateX(10px)",
      }}
    >
      <div className="mb-1.5 text-muted-foreground">{title}</div>
      <div className="flex flex-col gap-1">
        {entries.map((entry) => (
          <div
            key={entry.key}
            className={cn("flex items-center justify-between gap-3 tabular-nums", entry.dimmed && "opacity-45")}
          >
            <span className="flex min-w-0 items-center gap-1.5 text-foreground/80">
              <span className="size-2 shrink-0 rounded-[2.5px]" style={{ backgroundColor: entry.color }} aria-hidden />
              <span className="truncate">{entry.label}</span>
            </span>
            <span className="font-medium text-foreground">{entry.value}</span>
          </div>
        ))}
      </div>
      {footer ? <div className="mt-1.5 border-t border-border pt-1 text-[11px] text-muted-foreground">{footer}</div> : null}
    </div>
  );
}

export type ChartGridProps = {
  width: number;
  height: number;
  yTicks?: readonly { pos: number; value: number }[];
  xTicks?: readonly { pos: number; value?: number }[];
  dashed?: boolean;
};

export function ChartGrid({ width, height, yTicks = [], xTicks = [], dashed = false }: ChartGridProps) {
  return (
    <g data-slot="chart-grid" aria-hidden="true">
      {yTicks.map((tick, i) => (
        <line
          key={`y-${i}`}
          x1={0}
          x2={width}
          y1={tick.pos}
          y2={tick.pos}
          stroke={tick.value === 0 ? "var(--input)" : "var(--border)"}
          strokeWidth={1}
          strokeDasharray={dashed && tick.value !== 0 ? "3 3" : undefined}
        />
      ))}
      {xTicks.map((tick, i) => (
        <line
          key={`x-${i}`}
          x1={tick.pos}
          x2={tick.pos}
          y1={0}
          y2={height}
          stroke="var(--border)"
          strokeWidth={1}
          strokeDasharray={dashed ? "3 3" : undefined}
        />
      ))}
    </g>
  );
}

export type ChartAxisYProps = {
  ticks: readonly { pos: number; value: number }[];
  format?: ChartFormat;
  x?: number;
};

/** Labels start at the chart's left edge, in line with the heading above it. */
export function ChartAxisY({ ticks, format = "number", x }: ChartAxisYProps) {
  const start = x ?? -estimateYAxisWidth(ticks.map((tick) => tick.value), format);
  return (
    <g data-slot="chart-axis-y" aria-hidden="true">
      {ticks.map((tick, i) => (
        <text
          key={i}
          x={start}
          y={tick.pos}
          dy="0.32em"
          textAnchor="start"
          fontSize={11}
          fill="var(--muted-foreground)"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {formatAxisTick(tick.value, format)}
        </text>
      ))}
    </g>
  );
}

export type ChartAxisXProps = {
  ticks: readonly { pos: number; label: string }[];
  y: number;
  maxLabelChars?: number;
};

export function ChartAxisX({ ticks, y, maxLabelChars = 10 }: ChartAxisXProps) {
  return (
    <g data-slot="chart-axis-x" aria-hidden="true">
      {ticks.map((tick, i) => (
        <text
          key={i}
          x={tick.pos}
          y={y + 16}
          textAnchor="middle"
          fontSize={11}
          fill="var(--muted-foreground)"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {truncateLabel(tick.label, maxLabelChars)}
        </text>
      ))}
    </g>
  );
}

export type ChartCrosshairProps = {
  x: number;
  height: number;
  points?: readonly { y: number; color: string; dimmed?: boolean }[];
};

export function ChartCrosshair({ x, height, points = [] }: ChartCrosshairProps) {
  return (
    <g data-slot="chart-crosshair" pointerEvents="none" aria-hidden="true">
      <line x1={x} x2={x} y1={0} y2={height} stroke="var(--input)" strokeWidth={1} strokeDasharray="2 3" />
      {points.map((pt, i) => (
        <circle
          key={i}
          cx={x}
          cy={pt.y}
          r={3.75}
          fill={pt.color}
          stroke="var(--card)"
          strokeWidth={1.75}
          opacity={pt.dimmed ? 0.35 : 1}
        />
      ))}
    </g>
  );
}

export type ChartPatternDefsProps = {
  idPrefix: string;
  series: readonly ChartSeries[];
  vertical?: boolean;
};

/** Generates unique gradient, hatched, dotted, lines and duotone SVG definitions per series. */
export function ChartPatternDefs({ idPrefix, series, vertical = true }: ChartPatternDefsProps) {
  return (
    <defs>
      {series.map((s, i) => {
        const color = getSeriesColor(i, s.color);
        return (
          <g key={s.key}>
            <linearGradient
              id={`${idPrefix}-grad-${i}`}
              x1={vertical ? "0" : "0"}
              y1={vertical ? "0" : "0"}
              x2={vertical ? "0" : "1"}
              y2={vertical ? "1" : "0"}
            >
              <stop offset="0%" stopColor={color} stopOpacity={0.16} />
              <stop offset="100%" stopColor={color} stopOpacity={0.05} />
            </linearGradient>

            <linearGradient
              id={`${idPrefix}-bargrad-${i}`}
              x1={vertical ? "0" : "1"}
              y1={vertical ? "0" : "0"}
              x2={vertical ? "0" : "0"}
              y2={vertical ? "1" : "0"}
            >
              <stop offset="0%" stopColor={color} stopOpacity={0.95} />
              <stop offset="100%" stopColor={mixColor(color, 45)} stopOpacity={0.75} />
            </linearGradient>

            <pattern
              id={`${idPrefix}-hatched-${i}`}
              width={7}
              height={7}
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width={7} height={7} fill={mixColor(color, 12)} />
              <line x1={0} y1={0} x2={0} y2={7} stroke={color} strokeWidth={1.6} strokeOpacity={0.75} />
            </pattern>

            <pattern id={`${idPrefix}-dotted-${i}`} width={6} height={6} patternUnits="userSpaceOnUse">
              <rect width={6} height={6} fill={mixColor(color, 10)} />
              <circle cx={3} cy={3} r={1.15} fill={color} fillOpacity={0.78} />
            </pattern>

            <pattern id={`${idPrefix}-lines-${i}`} width={6} height={5} patternUnits="userSpaceOnUse">
              <rect width={6} height={5} fill={mixColor(color, 8)} />
              <line x1={0} y1={2.5} x2={6} y2={2.5} stroke={color} strokeWidth={1.2} strokeOpacity={0.72} />
            </pattern>

            <pattern
              id={`${idPrefix}-duotone-${i}`}
              width={6}
              height={6}
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-45)"
            >
              <rect width={6} height={6} fill={mixColor(color, 26)} />
              <rect width={2.4} height={6} fill={color} fillOpacity={0.75} />
            </pattern>
          </g>
        );
      })}
    </defs>
  );
}
