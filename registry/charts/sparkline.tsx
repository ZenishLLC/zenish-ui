"use client";

import { area as d3Area, curveMonotoneX, line as d3Line } from "d3-shape";
import { motion, useReducedMotion } from "motion/react";
import { useId, type ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { useChartSize } from "@/hooks/use-chart-size";
import { buildLinearYScale, computeNumericDomain, findNearestIndex } from "@/lib/chart-scales";
import { formatChartValue, getSeriesColor, type ChartFormat } from "@/lib/chart-utils";
import { instant } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type SparklineProps = Omit<ComponentProps<"div">, "children"> & {
  data: readonly number[];
  labels?: readonly string[];
  variant?: "area" | "line" | "bar";
  color?: string;
  format?: ChartFormat;
  height?: number;
  label?: string;
  reference?: number;
  showEndDot?: boolean;
  onInspect?: (point: { index: number; value: number; label?: string } | null) => void;
};

/** Compact inline trend chart sized for KPI cards, headers and table cells. */
export function Sparkline({
  data,
  labels,
  variant = "area",
  color = getSeriesColor(0),
  format = "number",
  height = 44,
  label = "Sparkline",
  reference,
  showEndDot = true,
  onInspect,
  className,
  ...props
}: SparklineProps) {
  const uid = useId().replace(/:/g, "");
  const reduced = useReducedMotion();
  const { ref, width } = useChartSize(height, 140);
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({
    count: data.length,
    onActiveChange: (idx) => {
      if (idx == null || data[idx] == null) onInspect?.(null);
      else onInspect?.({ index: idx, value: data[idx]!, label: labels?.[idx] });
    },
  });

  const finite = data.map((v) => (Number.isFinite(v) ? v : 0));
  const domain = computeNumericDomain(
    reference != null ? [...finite, reference] : finite,
    { zeroBaseline: variant === "bar", padding: 0.12 },
  );

  const pad = 4;
  const innerW = Math.max(1, width - pad * 2);
  const innerH = Math.max(1, height - pad * 2);
  const yScale = buildLinearYScale(domain, innerH, 2);
  const xFor = (i: number) => (finite.length <= 1 ? innerW / 2 : (i / (finite.length - 1)) * innerW);

  const pts = finite.map((v, i) => ({ x: xFor(i), y: yScale(v) }));
  const lineD =
    finite.length > 1
      ? d3Line<(typeof pts)[number]>()
          .x((p) => p.x)
          .y((p) => p.y)
          .curve(curveMonotoneX)(pts) ?? ""
      : "";
  const areaD =
    variant === "area" && finite.length > 1
      ? d3Area<(typeof pts)[number]>()
          .x((p) => p.x)
          .y0(innerH)
          .y1((p) => p.y)
          .curve(curveMonotoneX)(pts) ?? ""
      : "";

  const activeVal = activeIndex != null ? finite[activeIndex] : undefined;
  const activeLbl = activeIndex != null ? labels?.[activeIndex] : undefined;
  const announcement =
    activeVal != null ? `${activeLbl ? `${activeLbl}: ` : ""}${formatChartValue(activeVal, format)}` : "";

  const latest = finite[finite.length - 1] ?? 0;
  const first = finite[0] ?? 0;
  const srSummary =
    finite.length > 0
      ? `${label}. ${finite.length} points, start ${formatChartValue(first, format)}, latest ${formatChartValue(latest, format)}.`
      : `${label}. Empty.`;

  return (
    <div
      ref={ref}
      data-slot="sparkline"
      className={cn("relative w-full min-w-0 select-none", className)}
      style={{ height }}
      {...props}
    >
      <span className="sr-only">{srSummary}</span>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>

      <div className="absolute inset-0">
        {finite.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-md border border-dashed border-border text-[11px] text-muted-foreground">
            —
          </div>
        ) : (
          <svg
            width={width}
            height={height}
            role="img"
            aria-label={label}
            tabIndex={0}
            onKeyDown={onKeyDown}
            onFocus={onFocus}
            onBlur={onBlur}
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setActiveIndex(findNearestIndex(e.clientX - rect.left - pad, innerW, finite.length));
            }}
            onPointerLeave={() => setActiveIndex(null)}
            className="block overflow-visible rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <defs>
              <linearGradient id={`${uid}-spark`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.28} />
                <stop offset="100%" stopColor={color} stopOpacity={0.01} />
              </linearGradient>
            </defs>

            <g transform={`translate(${pad},${pad})`}>
              {reference != null ? (
                <line
                  x1={0}
                  x2={innerW}
                  y1={yScale(reference)}
                  y2={yScale(reference)}
                  stroke="var(--border)"
                  strokeDasharray="2 3"
                />
              ) : null}

              {variant === "bar" ? (
                finite.map((v, i) => {
                  const gap = 2;
                  const bw = Math.max(2, (innerW - gap * Math.max(0, finite.length - 1)) / finite.length);
                  const bx = i * (bw + gap);
                  const zeroY = yScale(0);
                  const by = Math.min(zeroY, yScale(v));
                  const bh = Math.max(1.5, Math.abs(yScale(v) - zeroY));
                  const dimmed = activeIndex != null && activeIndex !== i;
                  return (
                    <rect
                      key={i}
                      x={bx}
                      y={by}
                      width={bw}
                      height={bh}
                      rx={Math.min(2, bw / 2)}
                      fill={color}
                      opacity={dimmed ? 0.35 : 0.9}
                    />
                  );
                })
              ) : (
                <>
                  {areaD ? <path d={areaD} fill={`url(#${uid}-spark)`} /> : null}
                  {lineD ? (
                    <motion.path
                      d={lineD}
                      fill="none"
                      stroke={color}
                      strokeWidth={1.75}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={reduced ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={reduced ? instant : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    />
                  ) : null}
                  {showEndDot && pts.length > 0 && activeIndex == null ? (
                    <circle
                      cx={pts[pts.length - 1]!.x}
                      cy={pts[pts.length - 1]!.y}
                      r={2.5}
                      fill={color}
                      stroke="var(--card)"
                      strokeWidth={1.5}
                    />
                  ) : null}
                </>
              )}

              {activeIndex != null && pts[activeIndex] ? (
                <g pointerEvents="none">
                  <line
                    x1={pts[activeIndex]!.x}
                    x2={pts[activeIndex]!.x}
                    y1={0}
                    y2={innerH}
                    stroke="var(--input)"
                    strokeDasharray="2 2"
                  />
                  <circle
                    cx={pts[activeIndex]!.x}
                    cy={pts[activeIndex]!.y}
                    r={3.5}
                    fill={color}
                    stroke="var(--card)"
                    strokeWidth={1.75}
                  />
                </g>
              ) : null}
            </g>
          </svg>
        )}
      </div>
    </div>
  );
}
