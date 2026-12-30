"use client";

import { curveCatmullRom, line as d3Line } from "d3-shape";
import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartAxisY, ChartFrame, ChartGrid, ChartTooltip } from "@/lib/chart-frame";
import { buildLinearXScale, buildLinearYScale, computeNumericDomain, getSmartLinearTicks } from "@/lib/chart-scales";
import {
  estimateYAxisWidth,
  formatAxisTick,
  formatChartValue,
  getSeriesColor,
  mixColor,
  type ChartFormat,
} from "@/lib/chart-utils";
import { instant } from "@/lib/motion";

export type TrajectoryPoint = {
  period: string;
  x: number;
  y: number;
};

export type ConnectedScatterProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly TrajectoryPoint[];
  xLabel: string;
  yLabel: string;
  xFormat?: ChartFormat;
  yFormat?: ChartFormat;
  color?: string;
  height?: number;
  label?: string;
  loading?: boolean;
  emptyMessage?: string;
};

/** Ordered XY trajectory tracing how two coupled metrics evolve over time. */
export function ConnectedScatter({
  data,
  xLabel,
  yLabel,
  xFormat = "number",
  yFormat = "number",
  color = getSeriesColor(0),
  height = 220,
  label = "Connected scatter plot",
  loading = false,
  emptyMessage,
  className,
  ...props
}: ConnectedScatterProps) {
  const reduced = useReducedMotion();
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: data.length });

  const xDomain = computeNumericDomain(data.map((d) => d.x), { zeroBaseline: false, padding: 0.14 });
  const yDomain = computeNumericDomain(data.map((d) => d.y), { zeroBaseline: false, padding: 0.14, ceiling: yFormat === "percent" ? 100 : undefined });
  const active = activeIndex != null ? data[activeIndex] : undefined;

  const announcement = active
    ? `${active.period}: ${xLabel} ${formatChartValue(active.x, xFormat)}, ${yLabel} ${formatChartValue(active.y, yFormat)}`
    : "";

  const summary =
    data.length > 0
      ? `${label}. Trajectory of ${data.length} steps from ${data[0]!.period} to ${data[data.length - 1]!.period}.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="connected-scatter"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={data.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      {...props}
    >
      {({ width, height: h }) => {
        const provisionalY = buildLinearYScale(yDomain, Math.max(40, h - 38), 4);
        const marginLeft = estimateYAxisWidth(getSmartLinearTicks(provisionalY, 4), yFormat);
        const margin = { top: 14, right: 18, bottom: 26, left: marginLeft };
        const innerW = Math.max(20, width - margin.left - margin.right);
        const innerH = Math.max(20, h - margin.top - margin.bottom);

        const xScale = buildLinearXScale(xDomain, innerW, Math.max(3, Math.floor(innerW / 72)));
        const yScale = buildLinearYScale(yDomain, innerH, 4);
        const xTicks = getSmartLinearTicks(xScale, Math.max(3, Math.floor(innerW / 72))).map((v) => ({ value: v, pos: xScale(v) }));
        const yTicks = getSmartLinearTicks(yScale, 4).map((v) => ({ value: v, pos: yScale(v) }));

        const pts = data.map((d) => ({ ...d, sx: xScale(d.x), sy: yScale(d.y) }));
        const pathD =
          pts.length > 1
            ? d3Line<(typeof pts)[number]>()
                .x((p) => p.sx)
                .y((p) => p.sy)
                .curve(curveCatmullRom.alpha(0.5))(pts) ?? ""
            : "";

        const activePt = activeIndex != null ? pts[activeIndex] : undefined;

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
                <ChartGrid width={innerW} height={innerH} yTicks={yTicks} xTicks={xTicks} />

                {pathD ? (
                  <motion.path
                    d={pathD}
                    fill="none"
                    stroke={color}
                    strokeWidth={1.85}
                    strokeLinecap="round"
                    initial={reduced ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={reduced ? instant : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  />
                ) : null}

                {pts.map((pt, i) => {
                  const isEndpoint = i === 0 || i === pts.length - 1;
                  const isActive = activeIndex === i;
                  const progress = pts.length > 1 ? 35 + Math.round((i / (pts.length - 1)) * 65) : 100;
                  return (
                    <g key={pt.period} onPointerEnter={() => setActiveIndex(i)} style={{ cursor: "pointer" }}>
                      <circle
                        cx={pt.sx}
                        cy={pt.sy}
                        r={isActive ? 5.5 : isEndpoint ? 4.2 : 3.2}
                        fill={isActive || i === pts.length - 1 ? color : "var(--card)"}
                        stroke={mixColor(color, progress)}
                        strokeWidth={1.8}
                      />
                      {isEndpoint ? (
                        <text
                          x={pt.sx}
                          y={pt.sy > innerH * 0.55 ? pt.sy + 15 : pt.sy - 9}
                          textAnchor={pt.sx > innerW * 0.78 ? "end" : pt.sx < innerW * 0.22 ? "start" : "middle"}
                          fontSize={11}
                          fontWeight={i === pts.length - 1 ? 500 : 400}
                          fill={i === pts.length - 1 ? "var(--foreground)" : "var(--muted-foreground)"}
                        >
                          {pt.period}
                        </text>
                      ) : null}
                    </g>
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
              open={activePt != null}
              x={activePt ? margin.left + activePt.sx : 0}
              y={activePt ? Math.min(h - 76, Math.max(8, margin.top + activePt.sy - 20)) : 10}
              containerWidth={width}
              title={activePt?.period ?? ""}
              entries={
                activePt
                  ? [
                      { key: "x", label: xLabel, value: formatChartValue(activePt.x, xFormat), color },
                      { key: "y", label: yLabel, value: formatChartValue(activePt.y, yFormat), color },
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
