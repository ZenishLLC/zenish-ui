"use client";

import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartAxisX, ChartAxisY, ChartFrame, ChartTooltip } from "@/lib/chart-frame";
import { buildBandScale, buildLinearYScale, computeNumericDomain, findNearestIndex, getSmartLinearTicks } from "@/lib/chart-scales";
import { estimateYAxisWidth, formatChartValue, getSeriesColor, thinTickIndices, type ChartFormat } from "@/lib/chart-utils";

export type DitherPoint = {
  label: string;
  value: number;
};

export type DitherChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly DitherPoint[];
  color?: string;
  format?: ChartFormat;
  height?: number;
  label?: string;
  loading?: boolean;
  emptyMessage?: string;
};

/** 4x4 Bayer ordered-dithering threshold matrix normalized to [0, 1). */
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

/** Editorial ordered-dither stipple column chart inspired by print halftone graphics. */
export function DitherChart({
  data,
  color = getSeriesColor(0),
  format = "compact",
  height = 212,
  label = "Dither chart",
  loading = false,
  emptyMessage,
  className,
  ...props
}: DitherChartProps) {
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: data.length });
  const domain = computeNumericDomain(
    data.map((d) => Math.max(0, d.value)),
    { zeroBaseline: true, padding: 0.1 },
  );

  const labels = data.map((d) => d.label);
  const active = activeIndex != null ? data[activeIndex] : undefined;
  const announcement = active ? `${active.label}: ${formatChartValue(active.value, format)}` : "";
  const summary =
    data.length > 0
      ? `${label}. ${data.length} dithered columns from ${data[0]!.label} to ${data[data.length - 1]!.label}.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="dither-chart"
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
        const provisionalY = buildLinearYScale(domain, Math.max(40, h - 36), 4);
        const marginLeft = estimateYAxisWidth(getSmartLinearTicks(provisionalY, 4), format);
        const margin = { top: 10, right: 10, bottom: 26, left: marginLeft };
        const innerW = Math.max(40, width - margin.left - margin.right);
        const innerH = Math.max(40, h - margin.top - margin.bottom);

        const xBand = buildBandScale(labels, innerW, 0.22, 0.1);
        const band = xBand.bandwidth();
        const yScale = buildLinearYScale(domain, innerH, 4);
        const yTicks = getSmartLinearTicks(yScale, 4).map((v) => ({ value: v, pos: yScale(v) }));

        const maxXTicks = Math.max(2, Math.floor(innerW / 54));
        const xTicks = thinTickIndices(labels.length, maxXTicks).map((i) => ({
          pos: (xBand(labels[i]!) ?? 0) + band / 2,
          label: labels[i]!,
        }));

        const cell = 3.5;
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
                setActiveIndex(findNearestIndex(e.clientX - rect.left - margin.left, innerW, data.length));
              }}
              onPointerLeave={() => setActiveIndex(null)}
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <g transform={`translate(${margin.left},${margin.top})`}>
                {yTicks.map((t, i) => (
                  <line key={i} x1={0} x2={innerW} y1={t.pos} y2={t.pos} stroke="var(--border)" strokeDasharray="2 3" />
                ))}

                {data.map((item, di) => {
                  const bx = xBand(item.label) ?? 0;
                  const topY = yScale(Math.max(0, item.value));
                  const barH = Math.max(0, innerH - topY);
                  const cols = Math.max(2, Math.floor(band / cell));
                  const rows = Math.max(1, Math.floor(barH / cell));
                  const isActive = activeIndex === di;
                  const dimmed = activeIndex != null && !isActive;

                  const pixels: { x: number; y: number }[] = [];
                  for (let r = 0; r < rows; r++) {
                    // Dense at the top edge, fading gracefully down via Bayer dithering.
                    const progressFromTop = rows > 1 ? r / (rows - 1) : 0;
                    const density = Math.max(0.18, 1 - progressFromTop * 0.72);
                    for (let c = 0; c < cols; c++) {
                      const threshold = (BAYER_4X4[r & 3]![c & 3]! + 0.5) / 16;
                      if (density >= threshold) {
                        pixels.push({ x: bx + c * cell, y: topY + r * cell });
                      }
                    }
                  }

                  return (
                    <g key={item.label} style={{ opacity: dimmed ? 0.28 : 1, transition: "opacity 150ms ease" }}>
                      {barH > 1 ? (
                        <line
                          x1={bx}
                          x2={bx + cols * cell - 1}
                          y1={topY}
                          y2={topY}
                          stroke={color}
                          strokeWidth={2}
                          strokeLinecap="round"
                        />
                      ) : null}
                      {pixels.map((px, pi) => (
                        <rect key={pi} x={px.x} y={px.y} width={cell - 0.85} height={cell - 0.85} rx={0.7} fill={color} />
                      ))}
                    </g>
                  );
                })}

                <ChartAxisY ticks={yTicks} format={format} />
                <ChartAxisX ticks={xTicks} y={innerH} maxLabelChars={innerW < 280 ? 5 : 8} />
              </g>
            </svg>

            <ChartTooltip
              open={active != null}
              x={margin.left + activeCenter}
              containerWidth={width}
              title={active?.label ?? ""}
              entries={
                active ? [{ key: "v", label: "Value", value: formatChartValue(active.value, format), color }] : []
              }
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
