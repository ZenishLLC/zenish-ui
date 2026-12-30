"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartTooltip } from "@/lib/chart-frame";
import { buildLinearYScale, computeNumericDomain, findNearestIndex } from "@/lib/chart-scales";
import { formatChartValue, getSeriesColor, mixColor, truncateLabel, type ChartFormat } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type IsometricBarItem = {
  id: string;
  label: string;
  value: number;
  color?: string;
};

export type IsometricBarChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly IsometricBarItem[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  loading?: boolean;
  emptyMessage?: string;
};

/** 3D isometric column prisms shaded with theme-token light, mid and deep faces. */
export function IsometricBarChart({
  data,
  format = "compact",
  height = 216,
  label = "Isometric bar chart",
  loading = false,
  emptyMessage,
  className,
  ...props
}: IsometricBarChartProps) {
  const reduced = useReducedMotion();
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: data.length });
  const domain = computeNumericDomain(
    data.map((d) => Math.max(0, d.value)),
    { zeroBaseline: true, padding: 0.14 },
  );

  const active = activeIndex != null ? data[activeIndex] : undefined;
  const announcement = active ? `${active.label}: ${formatChartValue(active.value, format)}` : "";
  const summary =
    data.length > 0
      ? `${label}. ${data.length} isometric columns. Highest: ${[...data].sort((a, b) => b.value - a.value)[0]!.label}.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="isometric-bar-chart"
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
        const margin = { top: 24, right: 16, bottom: 28, left: 16 };
        const innerW = Math.max(60, width - margin.left - margin.right);
        const innerH = Math.max(50, h - margin.top - margin.bottom);

        const yScale = buildLinearYScale(domain, innerH, 3);
        const count = data.length;
        const slot = innerW / Math.max(1, count);
        const halfW = Math.max(8, Math.min(20, slot * 0.34));
        const isoY = halfW * 0.48;

        const cxFor = (i: number) => slot * (i + 0.5);
        const activeX = activeIndex != null ? margin.left + cxFor(activeIndex) : 0;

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
                setActiveIndex(findNearestIndex(e.clientX - rect.left - margin.left, innerW, count));
              }}
              onPointerLeave={() => setActiveIndex(null)}
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <g transform={`translate(${margin.left},${margin.top})`}>
                {/* Subtle isometric floor plane */}
                <line x1={0} x2={innerW} y1={innerH + isoY} y2={innerH + isoY} stroke="var(--border)" strokeWidth={1} />
                {[0.33, 0.66].map((r) => (
                  <line
                    key={r}
                    x1={0}
                    x2={innerW}
                    y1={innerH * r}
                    y2={innerH * r}
                    stroke="var(--border)"
                    strokeDasharray="2 4"
                  />
                ))}

                {data.map((item, i) => {
                  const cx = cxFor(i);
                  const val = Math.max(0, item.value);
                  const topY = yScale(val);
                  const baseY = innerH;
                  const colH = Math.max(4, baseY - topY);
                  const color = getSeriesColor(i, item.color);
                  const isActive = activeIndex === i;
                  const dimmed = activeIndex != null && !isActive;

                  // Three faces of the isometric prism
                  const topFace = `${cx},${topY - isoY} ${cx + halfW},${topY} ${cx},${topY + isoY} ${cx - halfW},${topY}`;
                  const leftFace = `${cx - halfW},${topY} ${cx},${topY + isoY} ${cx},${topY + colH + isoY} ${cx - halfW},${topY + colH}`;
                  const rightFace = `${cx},${topY + isoY} ${cx + halfW},${topY} ${cx + halfW},${topY + colH} ${cx},${topY + colH + isoY}`;

                  const topFill = mixColor(color, 72, "var(--card)");
                  const leftFill = color;
                  const rightFill = mixColor(color, 74, "var(--foreground)");

                  return (
                    <motion.g
                      key={item.id}
                      onPointerEnter={() => setActiveIndex(i)}
                      style={{ opacity: dimmed ? 0.3 : 1, transition: "opacity 150ms ease", cursor: "pointer" }}
                      initial={reduced ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: dimmed ? 0.3 : 1, y: isActive ? -3 : 0 }}
                      transition={reduced ? instant : { ...motionPresets.settle, delay: i * 0.04 }}
                    >
                      <polygon points={leftFace} fill={leftFill} />
                      <polygon points={rightFace} fill={rightFill} />
                      <polygon points={topFace} fill={topFill} stroke={mixColor(color, 90)} strokeWidth={0.5} />

                      <text
                        x={cx}
                        y={baseY + isoY + 15}
                        textAnchor="middle"
                        fontSize={11}
                        fontWeight={isActive ? 600 : 400}
                        fill={isActive ? "var(--foreground)" : "var(--muted-foreground)"}
                      >
                        {truncateLabel(item.label, width < 300 ? 5 : 8)}
                      </text>
                    </motion.g>
                  );
                })}
              </g>
            </svg>

            <ChartTooltip
              open={active != null}
              x={activeX}
              y={8}
              containerWidth={width}
              title={active?.label ?? ""}
              entries={
                active
                  ? [
                      {
                        key: active.id,
                        label: "Value",
                        value: formatChartValue(active.value, format),
                        color: getSeriesColor(activeIndex ?? 0, active.color),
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
