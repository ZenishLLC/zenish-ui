"use client";

import { area as d3Area, curveMonotoneX, line as d3Line } from "d3-shape";
import { motion, useReducedMotion } from "motion/react";
import { useId, type ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartAxisX, ChartFrame, ChartTooltip } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, mixColor, thinTickIndices, truncateLabel, type ChartFormat } from "@/lib/chart-utils";
import { instant } from "@/lib/motion";

export type RidgelineSeries = {
  id: string;
  label: string;
  values: readonly number[];
  color?: string;
};

export type RidgelineChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly RidgelineSeries[];
  xLabels: readonly string[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  /** Overlap factor between adjacent ridges (1 = touching, 1.8 = overlapping). */
  overlap?: number;
  loading?: boolean;
  emptyMessage?: string;
};

export function RidgelineChart({
  data,
  xLabels,
  format = "number",
  height = 220,
  label = "Ridgeline chart",
  overlap = 1.65,
  loading = false,
  emptyMessage,
  className,
  ...props
}: RidgelineChartProps) {
  const uid = useId().replace(/:/g, "");
  const reduced = useReducedMotion();
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: data.length });

  const peak = Math.max(1, ...data.flatMap((s) => s.values.map((v) => Math.max(0, v))));
  const activeRidge = activeIndex != null ? data[activeIndex] : undefined;
  const activePeak = activeRidge ? Math.max(0, ...activeRidge.values) : 0;
  const activePeakIdx = activeRidge ? activeRidge.values.indexOf(activePeak) : -1;

  const announcement = activeRidge
    ? `${activeRidge.label}: peak ${formatChartValue(activePeak, format)} at ${xLabels[activePeakIdx] ?? ""}`
    : "";

  const summary =
    data.length > 0
      ? `${label}. ${data.length} overlapping distribution curves across ${xLabels.length} bins.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="ridgeline-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={data.length === 0 || xLabels.length < 2}
      emptyMessage={emptyMessage}
      className={className}
      {...props}
    >
      {({ width, height: h }) => {
        const longestLabel = data.reduce((m, d) => Math.max(m, Math.min(9, d.label.length)), 4);
        // The first ridge rises above its own row, so the plot starts lower.
        const lift = overlap - 1;
        const top = data.length ? Math.max(8, (((h - 24) / data.length) * lift + 6) / (1 + lift / data.length)) : 8;
        const margin = { top, right: 12, bottom: 24, left: Math.min(72, Math.max(46, Math.ceil(longestLabel * 6.8) + 10)) };
        const innerW = Math.max(40, width - margin.left - margin.right);
        const innerH = Math.max(40, h - margin.top - margin.bottom);

        const rowStep = data.length > 1 ? innerH / data.length : innerH;
        const ridgeH = rowStep * overlap;
        const xFor = (i: number) => (i / Math.max(1, xLabels.length - 1)) * innerW;

        const maxXTicks = Math.max(2, Math.floor(innerW / 54));
        const xTicks = thinTickIndices(xLabels.length, maxXTicks).map((i) => ({
          pos: xFor(i),
          label: xLabels[i]!,
        }));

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
              <defs>
                {data.map((row, ri) => {
                  const c = getSeriesColor(ri, row.color);
                  return (
                    <linearGradient key={row.id} id={`${uid}-ridge-${ri}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={c} stopOpacity={0.28} />
                      <stop offset="100%" stopColor={mixColor(c, 10)} stopOpacity={0.85} />
                    </linearGradient>
                  );
                })}
              </defs>

              <g transform={`translate(${margin.left},${margin.top})`}>
                {data.map((row, ri) => {
                  const baselineY = (ri + 1) * rowStep;
                  const color = getSeriesColor(ri, row.color);
                  const isActive = activeIndex === ri;
                  const dimmed = activeIndex != null && !isActive;

                  const pts = row.values.map((v, xi) => ({
                    x: xFor(xi),
                    y: baselineY - (Math.max(0, v) / peak) * ridgeH,
                  }));

                  const areaD =
                    d3Area<(typeof pts)[number]>()
                      .x((p) => p.x)
                      .y0(baselineY)
                      .y1((p) => p.y)
                      .curve(curveMonotoneX)(pts) ?? "";

                  const lineD =
                    d3Line<(typeof pts)[number]>()
                      .x((p) => p.x)
                      .y((p) => p.y)
                      .curve(curveMonotoneX)(pts) ?? "";

                  return (
                    <motion.g
                      key={row.id}
                      onPointerEnter={() => setActiveIndex(ri)}
                      style={{ opacity: dimmed ? 0.28 : 1, transition: "opacity 150ms ease", cursor: "pointer" }}
                      initial={reduced ? false : { opacity: 0, y: 5 }}
                      animate={{ opacity: dimmed ? 0.28 : 1, y: 0 }}
                      transition={reduced ? instant : { duration: 0.35, delay: ri * 0.04 }}
                    >
                      <line x1={0} x2={innerW} y1={baselineY} y2={baselineY} stroke="var(--border)" strokeWidth={1} />
                      <path d={areaD} fill={`url(#${uid}-ridge-${ri})`} />
                      <path d={lineD} fill="none" stroke={color} strokeWidth={isActive ? 2.1 : 1.5} />
                      <text
                        x={-margin.left}
                        y={baselineY - 3}
                        textAnchor="start"
                        fontSize={11}
                        fontWeight={isActive ? 500 : 400}
                        fill={isActive ? "var(--foreground)" : "var(--muted-foreground)"}
                      >
                        {truncateLabel(row.label, 9)}
                      </text>
                    </motion.g>
                  );
                })}

                <ChartAxisX ticks={xTicks} y={innerH} maxLabelChars={innerW < 280 ? 5 : 8} />
              </g>
            </svg>

            <ChartTooltip
              open={activeRidge != null}
              x={width * 0.55}
              y={activeIndex != null ? Math.min(h - 72, Math.max(6, margin.top + activeIndex * rowStep)) : 10}
              containerWidth={width}
              title={activeRidge?.label ?? ""}
              entries={
                activeRidge
                  ? [
                      {
                        key: "peak",
                        label: `Peak (${xLabels[activePeakIdx] ?? ""})`,
                        value: formatChartValue(activePeak, format),
                        color: getSeriesColor(activeIndex ?? 0, activeRidge.color),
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
