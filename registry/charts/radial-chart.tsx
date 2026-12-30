"use client";

import { arc as d3Arc } from "d3-shape";
import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartLegend } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, type ChartFormat } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type RadialItem = {
  key: string;
  label: string;
  value: number;
  max?: number;
  color?: string;
};

export type RadialChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly RadialItem[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  max?: number;
  /** Sweep angle in degrees (default 270 for an open technical dial). */
  sweepAngle?: number;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

export function RadialChart({
  data,
  format = "percent",
  height = 220,
  label = "Radial chart",
  max = 100,
  sweepAngle = 270,
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: RadialChartProps) {
  const reduced = useReducedMotion();
  const { activeIndex, setActiveIndex, hoveredSeries, setHoveredSeries, onKeyDown, onFocus, onBlur } =
    useChartInteraction({ count: data.length });

  const resolvedIndex =
    activeIndex ?? (hoveredSeries != null ? data.findIndex((d) => d.key === hoveredSeries) : -1);
  const activeItem = resolvedIndex >= 0 ? data[resolvedIndex] : data[0];

  const announcement =
    resolvedIndex >= 0 && activeItem
      ? `${activeItem.label}: ${formatChartValue(activeItem.value, format)} of ${formatChartValue(activeItem.max ?? max, format)}`
      : "";

  const summary =
    data.length > 0
      ? `${label}. ${data.map((d) => `${d.label} ${formatChartValue(d.value, format)}`).join(", ")}.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="radial-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={data.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showLegend ? (
          <ChartLegend
            series={data.map((d, i) => ({ key: d.key, label: d.label, color: getSeriesColor(i, d.color) }))}
            hoveredSeries={resolvedIndex >= 0 ? data[resolvedIndex]?.key : hoveredSeries}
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
        const size = Math.min(width, h);
        const outerMax = Math.max(36, size / 2 - 10);
        const count = data.length;
        const innerMin = outerMax * 0.42;
        const gap = count > 3 ? 5 : 6;
        const trackWidth = Math.max(6, Math.min(12, (outerMax - innerMin - gap * (count - 1)) / Math.max(1, count)));

        const sweepRad = (sweepAngle * Math.PI) / 180;
        const startAngle = -sweepRad / 2;

        return (
          <div className="relative flex h-full w-full items-center justify-center">
            <svg
              width={size}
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
              <g transform={`translate(${size / 2},${h / 2})`}>
                {data.map((item, i) => {
                  const rOuter = outerMax - i * (trackWidth + gap);
                  const rInner = Math.max(8, rOuter - trackWidth);
                  const cap = item.max ?? max;
                  const ratio = cap > 0 ? Math.max(0, Math.min(1, item.value / cap)) : 0;
                  const color = getSeriesColor(i, item.color);
                  const isDimmed = resolvedIndex >= 0 && resolvedIndex !== i;

                  const bgPath =
                    d3Arc()({
                      innerRadius: rInner,
                      outerRadius: rOuter,
                      startAngle,
                      endAngle: startAngle + sweepRad,
                    }) ?? "";

                  const valPath =
                    ratio > 0
                      ? d3Arc().cornerRadius(trackWidth / 2)({
                          innerRadius: rInner,
                          outerRadius: rOuter,
                          startAngle,
                          endAngle: startAngle + sweepRad * ratio,
                        }) ?? ""
                      : "";

                  return (
                    <g
                      key={item.key}
                      onPointerEnter={() => setActiveIndex(i)}
                      style={{ opacity: isDimmed ? 0.28 : 1, transition: "opacity 150ms ease", cursor: "pointer" }}
                    >
                      <path d={bgPath} fill="var(--accent)" />
                      {valPath ? (
                        <motion.path
                          d={valPath}
                          fill={color}
                          initial={reduced ? false : { opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={reduced ? instant : { ...motionPresets.settle, delay: i * 0.06 }}
                        />
                      ) : null}
                    </g>
                  );
                })}

                {activeItem ? (
                  <g pointerEvents="none" textAnchor="middle">
                    <text
                      y={-2}
                      fontSize={19}
                      fontWeight={600}
                      fill="var(--foreground)"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {formatChartValue(activeItem.value, format)}
                    </text>
                    <text y={15} fontSize={11} fill="var(--muted-foreground)">
                      {activeItem.label.length > 14 ? `${activeItem.label.slice(0, 13)}…` : activeItem.label}
                    </text>
                  </g>
                ) : null}
              </g>
            </svg>
          </div>
        );
      }}
    </ChartFrame>
  );
}
