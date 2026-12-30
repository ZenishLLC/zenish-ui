"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartLegend, ChartTooltip } from "@/lib/chart-frame";
import { buildLinearXScale, computeNumericDomain, getSmartLinearTicks } from "@/lib/chart-scales";
import { formatAxisTick, formatChartValue, getSeriesColor, type ChartFormat, type ChartSeries } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type BeeswarmPoint = {
  id: string;
  label: string;
  value: number;
  group?: string;
};

export type BeeswarmProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly BeeswarmPoint[];
  groups?: readonly ChartSeries[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  dotRadius?: number;
  showMedian?: boolean;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

/** Exact deterministic beeswarm dodge along a horizontal scale. */
function dodgeSwarm(
  points: readonly (BeeswarmPoint & { x: number; color: string })[],
  radius: number,
  maxOffset: number,
) {
  const minDist = radius * 2 + 1.8;
  const minDistSq = minDist * minDist;
  const placed: (BeeswarmPoint & { x: number; y: number; color: string })[] = [];

  for (const pt of points) {
    // Collect active neighbors within horizontal range.
    const candidates: number[] = [0];
    for (const prev of placed) {
      const dx = pt.x - prev.x;
      if (dx >= minDist) continue;
      const dy = Math.sqrt(Math.max(0, minDistSq - dx * dx));
      candidates.push(prev.y + dy, prev.y - dy);
    }

    let bestY = 0;
    let bestAbs = Infinity;
    for (const cy of candidates) {
      if (Math.abs(cy) > maxOffset) continue;
      let collides = false;
      for (const prev of placed) {
        const dx = pt.x - prev.x;
        if (dx >= minDist) continue;
        const dy = cy - prev.y;
        if (dx * dx + dy * dy < minDistSq - 0.05) {
          collides = true;
          break;
        }
      }
      if (!collides && Math.abs(cy) < bestAbs) {
        bestAbs = Math.abs(cy);
        bestY = cy;
      }
    }

    placed.push({ ...pt, y: bestY });
  }
  return placed;
}

export function Beeswarm({
  data,
  groups,
  format = "number",
  height = 178,
  label = "Beeswarm plot",
  dotRadius = 4.2,
  showMedian = true,
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: BeeswarmProps) {
  const reduced = useReducedMotion();
  const sorted = [...data].sort((a, b) => a.value - b.value);
  const resolvedGroups: readonly ChartSeries[] =
    groups && groups.length > 0
      ? groups
      : [...new Set(sorted.map((d) => d.group ?? "default"))].map((k) => ({
          key: k,
          label: k === "default" ? label : k,
        }));

  const colorMap = new Map(resolvedGroups.map((g, i) => [g.key, getSeriesColor(i, g.color)]));
  const domain = computeNumericDomain(sorted.map((d) => d.value), { zeroBaseline: false, padding: 0.08 });
  const median = sorted.length > 0 ? sorted[Math.floor(sorted.length / 2)]!.value : 0;

  const { activeIndex, setActiveIndex, hoveredSeries, setHoveredSeries, onKeyDown, onFocus, onBlur } =
    useChartInteraction({ count: sorted.length });
  const activePt = activeIndex != null ? sorted[activeIndex] : undefined;

  const announcement = activePt ? `${activePt.label}: ${formatChartValue(activePt.value, format)}` : "";
  const summary =
    sorted.length > 0
      ? `${label}. ${sorted.length} observations, median ${formatChartValue(median, format)}.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="beeswarm"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={sorted.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showLegend && resolvedGroups.length > 1 ? (
          <ChartLegend series={resolvedGroups} hoveredSeries={hoveredSeries} onHoverSeries={setHoveredSeries} />
        ) : undefined
      }
      {...props}
    >
      {({ width, height: h }) => {
        const margin = { top: 14, right: 16, bottom: 26, left: 16 };
        const innerW = Math.max(20, width - margin.left - margin.right);
        const innerH = Math.max(20, h - margin.top - margin.bottom);
        const centerY = innerH / 2;

        const xScale = buildLinearXScale(domain, innerW, Math.max(3, Math.floor(innerW / 72)));
        const ticks = getSmartLinearTicks(xScale, Math.max(3, Math.floor(innerW / 72)));
        const scaled = sorted.map((d) => ({
          ...d,
          x: xScale(d.value),
          color: colorMap.get(d.group ?? "default") ?? getSeriesColor(0),
        }));
        const placed = dodgeSwarm(scaled, dotRadius, Math.max(12, innerH / 2 - dotRadius - 4));
        const activePlaced = activeIndex != null ? placed[activeIndex] : undefined;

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
                <line x1={0} x2={innerW} y1={centerY} y2={centerY} stroke="var(--border)" strokeWidth={1} />
                <line x1={0} x2={innerW} y1={innerH} y2={innerH} stroke="var(--border)" strokeWidth={1} />

                {showMedian ? (
                  <g aria-hidden="true">
                    <line
                      x1={xScale(median)}
                      x2={xScale(median)}
                      y1={4}
                      y2={innerH}
                      stroke="var(--input)"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={xScale(median)}
                      y={0}
                      textAnchor="middle"
                      fontSize={11}
                      fill="var(--muted-foreground)"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      Median {formatAxisTick(median, format)}
                    </text>
                  </g>
                ) : null}

                {placed.map((pt, i) => {
                  const groupKey = pt.group ?? "default";
                  const isActive = activeIndex === i;
                  const dimmed =
                    (hoveredSeries != null && hoveredSeries !== groupKey) ||
                    (activeIndex != null && !isActive);

                  return (
                    <motion.circle
                      key={pt.id}
                      cx={pt.x}
                      cy={centerY + pt.y}
                      r={isActive ? dotRadius + 1.8 : dotRadius}
                      fill={pt.color}
                      stroke={isActive ? "var(--foreground)" : "var(--card)"}
                      strokeWidth={isActive ? 1.8 : 1.1}
                      onPointerEnter={() => setActiveIndex(i)}
                      style={{ opacity: dimmed ? 0.25 : 0.94, transition: "opacity 150ms ease", cursor: "pointer" }}
                      initial={reduced ? false : { opacity: 0, scale: 0 }}
                      animate={{ opacity: dimmed ? 0.25 : 0.94, scale: 1 }}
                      transition={reduced ? instant : { ...motionPresets.snap, delay: Math.min(0.28, i * 0.01) }}
                    />
                  );
                })}

                <g aria-hidden="true">
                  {ticks.map((t, i) => (
                    <text
                      key={i}
                      x={xScale(t)}
                      y={innerH + 16}
                      textAnchor="middle"
                      fontSize={11}
                      fill="var(--muted-foreground)"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {formatAxisTick(t, format)}
                    </text>
                  ))}
                </g>
              </g>
            </svg>

            <ChartTooltip
              open={activePlaced != null}
              x={activePlaced ? margin.left + activePlaced.x : 0}
              y={10}
              containerWidth={width}
              title={activePlaced?.label ?? ""}
              entries={
                activePlaced
                  ? [
                      {
                        key: "val",
                        label: activePlaced.group ?? "Value",
                        value: formatChartValue(activePlaced.value, format),
                        color: activePlaced.color,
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
