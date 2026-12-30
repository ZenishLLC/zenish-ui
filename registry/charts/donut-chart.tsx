"use client";

import { arc as d3Arc, pie as d3Pie, type PieArcDatum } from "d3-shape";
import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartLegend } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, type ChartFormat } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type DonutSlice = {
  key: string;
  label: string;
  value: number;
  color?: string;
};

export type DonutChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly DonutSlice[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  /** Ratio from 0 (pie) to 0.85 (thin ring). */
  innerRadius?: number;
  padAngle?: number;
  cornerRadius?: number;
  centerLabel?: string;
  centerValue?: string;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

export function DonutChart({
  data,
  format = "compact",
  height = 220,
  label = "Donut chart",
  innerRadius = 0.66,
  padAngle = 0.03,
  cornerRadius = 5,
  centerLabel = "Total",
  centerValue,
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: DonutChartProps) {
  const reduced = useReducedMotion();
  const positive = data.filter((d) => Number.isFinite(d.value) && d.value > 0);
  const total = positive.reduce((sum, d) => sum + d.value, 0);
  const { activeIndex, setActiveIndex, hoveredSeries, setHoveredSeries, onKeyDown, onFocus, onBlur } =
    useChartInteraction({ count: positive.length });

  const resolvedIndex =
    activeIndex ?? (hoveredSeries != null ? positive.findIndex((d) => d.key === hoveredSeries) : -1);
  const activeSlice = resolvedIndex >= 0 ? positive[resolvedIndex] : undefined;

  const pieGen = d3Pie<DonutSlice>()
    .value((d) => d.value)
    .sort(null)
    .padAngle(innerRadius > 0 ? padAngle : padAngle * 0.5);
  const arcs = pieGen([...positive]);

  const announcement = activeSlice
    ? `${activeSlice.label}: ${formatChartValue(activeSlice.value, format)} (${total > 0 ? ((activeSlice.value / total) * 100).toFixed(1) : "0"}%)`
    : "";

  const summary =
    positive.length > 0
      ? `${label}. Total ${formatChartValue(total, format)}. ${positive
          .slice(0, 5)
          .map((d) => `${d.label} ${formatChartValue(d.value, format)}`)
          .join(", ")}.`
      : `${label}. No data available.`;

  const displayValue = activeSlice
    ? formatChartValue(activeSlice.value, format)
    : (centerValue ?? formatChartValue(total, format));
  const displaySub = activeSlice
    ? `${activeSlice.label} · ${total > 0 ? Math.round((activeSlice.value / total) * 100) : 0}%`
    : centerLabel;

  return (
    <ChartFrame
      data-slot="donut-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={positive.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showLegend ? (
          <ChartLegend
            series={positive.map((d, i) => ({ key: d.key, label: d.label, color: getSeriesColor(i, d.color) }))}
            hoveredSeries={activeSlice?.key ?? hoveredSeries}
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
        const outerR = Math.max(24, size / 2 - 10);
        const innerR = Math.max(0, Math.min(outerR - 6, outerR * innerRadius));
        const arcGen = d3Arc<PieArcDatum<DonutSlice>>()
          .innerRadius(innerR)
          .outerRadius(outerR)
          .cornerRadius(cornerRadius);
        const activeArcGen = d3Arc<PieArcDatum<DonutSlice>>()
          .innerRadius(innerR)
          .outerRadius(outerR + 4)
          .cornerRadius(cornerRadius);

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
                {arcs.map((datum, i) => {
                  const color = getSeriesColor(i, datum.data.color);
                  const isActive = resolvedIndex === i;
                  const isDimmed = resolvedIndex >= 0 && !isActive;
                  const d = (isActive ? activeArcGen(datum) : arcGen(datum)) ?? "";
                  return (
                    <motion.path
                      key={datum.data.key}
                      d={d}
                      fill={color}
                      onPointerEnter={() => setActiveIndex(i)}
                      style={{
                        opacity: isDimmed ? 0.3 : 1,
                        transition: "opacity 150ms ease",
                        cursor: "pointer",
                      }}
                      initial={reduced ? false : { opacity: 0, scale: 0.92 }}
                      animate={{ opacity: isDimmed ? 0.3 : 1, scale: 1 }}
                      transition={reduced ? instant : { ...motionPresets.settle, delay: Math.min(0.24, i * 0.04) }}
                    />
                  );
                })}

                {innerRadius >= 0.45 ? (
                  <g pointerEvents="none" textAnchor="middle">
                    <text
                      y={-3}
                      fontSize={size < 180 ? 17 : 20}
                      fontWeight={600}
                      fill="var(--foreground)"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {displayValue}
                    </text>
                    <text y={16} fontSize={11} fill="var(--muted-foreground)">
                      {displaySub.length > 18 ? `${displaySub.slice(0, 17)}…` : displaySub}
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
