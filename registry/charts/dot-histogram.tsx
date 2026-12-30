"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartAxisX, ChartFrame, ChartTooltip } from "@/lib/chart-frame";
import { buildBandScale, findNearestIndex } from "@/lib/chart-scales";
import { formatChartValue, getSeriesColor, mixColor, thinTickIndices, type ChartFormat } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type DotHistogramBin = {
  label: string;
  count: number;
};

export type DotHistogramProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly DotHistogramBin[];
  /** Units represented by each dot. */
  unitSize?: number;
  color?: string;
  format?: ChartFormat;
  height?: number;
  label?: string;
  highlightPeak?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

export function DotHistogram({
  data,
  unitSize = 1,
  color = getSeriesColor(0),
  format = "number",
  height = 200,
  label = "Dot histogram",
  highlightPeak = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: DotHistogramProps) {
  const reduced = useReducedMotion();
  const safeUnit = Math.max(1, unitSize);
  const bins = data.map((b) => ({
    label: b.label,
    count: Math.max(0, Number.isFinite(b.count) ? b.count : 0),
    dots: Math.round(Math.max(0, b.count) / safeUnit),
  }));

  const maxDots = Math.max(1, ...bins.map((b) => b.dots));
  const peakCount = Math.max(0, ...bins.map((b) => b.count));
  const total = bins.reduce((s, b) => s + b.count, 0);
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: bins.length });

  const activeBin = activeIndex != null ? bins[activeIndex] : undefined;
  const announcement = activeBin ? `${activeBin.label}: ${formatChartValue(activeBin.count, format)}` : "";
  const summary =
    bins.length > 0
      ? `${label}. ${bins.length} bins totaling ${formatChartValue(total, format)}. Peak bin count ${formatChartValue(peakCount, format)}.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="dot-histogram"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={bins.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      {...props}
    >
      {({ width, height: h }) => {
        const margin = { top: 14, right: 10, bottom: 26, left: 10 };
        const innerW = Math.max(20, width - margin.left - margin.right);
        const innerH = Math.max(20, h - margin.top - margin.bottom);

        const labels = bins.map((b) => b.label);
        const xBand = buildBandScale(labels, innerW, 0.24, 0.12);
        const band = xBand.bandwidth();
        const dotR = Math.max(2.6, Math.min(5.2, band * 0.36, innerH / (maxDots * 2.55)));
        const stepY = Math.min(dotR * 2.45, innerH / Math.max(1, maxDots));

        const maxXTicks = Math.max(2, Math.floor(innerW / 54));
        const xTicks = thinTickIndices(labels.length, maxXTicks).map((i) => ({
          pos: (xBand(labels[i]!) ?? 0) + band / 2,
          label: labels[i]!,
        }));
        const activeCenter = activeIndex != null ? (xBand(labels[activeIndex]!) ?? 0) + band / 2 : 0;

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
                setActiveIndex(findNearestIndex(e.clientX - rect.left - margin.left, innerW, bins.length));
              }}
              onPointerLeave={() => setActiveIndex(null)}
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <g transform={`translate(${margin.left},${margin.top})`}>
                <line x1={0} x2={innerW} y1={innerH} y2={innerH} stroke="var(--border)" strokeWidth={1} />

                {activeIndex != null ? (
                  <rect
                    x={(xBand(labels[activeIndex]!) ?? 0) - 2}
                    y={0}
                    width={band + 4}
                    height={innerH}
                    rx={6}
                    fill="var(--accent)"
                  />
                ) : null}

                {bins.map((bin, bi) => {
                  const cx = (xBand(bin.label) ?? 0) + band / 2;
                  const isPeak = highlightPeak && bin.count === peakCount && peakCount > 0;
                  const isDimmed = activeIndex != null && activeIndex !== bi;
                  const fill = isPeak ? color : mixColor(color, 55);
                  return (
                    <g key={bin.label} style={{ opacity: isDimmed ? 0.28 : 1, transition: "opacity 150ms ease" }}>
                      {Array.from({ length: bin.dots }, (_, di) => (
                        <motion.circle
                          key={di}
                          cx={cx}
                          cy={innerH - dotR - 2 - di * stepY}
                          r={dotR}
                          fill={fill}
                          initial={reduced ? false : { opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={reduced ? instant : { ...motionPresets.snap, delay: Math.min(0.28, (bi + di) * 0.012) }}
                        />
                      ))}
                    </g>
                  );
                })}

                <ChartAxisX ticks={xTicks} y={innerH} maxLabelChars={innerW < 280 ? 5 : 8} />
              </g>
            </svg>

            <ChartTooltip
              open={activeBin != null}
              x={margin.left + activeCenter}
              containerWidth={width}
              title={activeBin?.label ?? ""}
              entries={
                activeBin
                  ? [{ key: "count", label: "Count", value: formatChartValue(activeBin.count, format), color }]
                  : []
              }
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
