"use client";

import { area as d3Area, curveMonotoneX } from "d3-shape";
import { useId, type ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartTooltip } from "@/lib/chart-frame";
import { findNearestIndex } from "@/lib/chart-scales";
import { formatChartValue, mixColor, truncateLabel, type ChartFormat } from "@/lib/chart-utils";

export type HorizonSeries = {
  id: string;
  label: string;
  values: readonly number[];
};

export type HorizonChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly HorizonSeries[];
  xLabels?: readonly string[];
  bands?: 2 | 3;
  positiveColor?: string;
  negativeColor?: string;
  format?: ChartFormat;
  height?: number;
  label?: string;
  loading?: boolean;
  emptyMessage?: string;
};

/** Multi-band folded horizon chart for scanning dense parallel time series. */
export function HorizonChart({
  data,
  xLabels,
  bands = 3,
  positiveColor = "var(--chart-1)",
  negativeColor = "var(--chart-4)",
  format = "number",
  height = 204,
  label = "Horizon chart",
  loading = false,
  emptyMessage,
  className,
  ...props
}: HorizonChartProps) {
  const uid = useId().replace(/:/g, "");
  const count = Math.max(0, ...data.map((d) => d.values.length));
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count });

  const maxAbs = Math.max(1, ...data.flatMap((s) => s.values.map((v) => Math.abs(Number.isFinite(v) ? v : 0))));
  const bandStep = maxAbs / bands;

  const activeXLabel = activeIndex != null ? (xLabels?.[activeIndex] ?? `Point ${activeIndex + 1}`) : "";
  const announcement =
    activeIndex != null
      ? `${activeXLabel}: ${data.map((s) => `${s.label} ${formatChartValue(s.values[activeIndex] ?? 0, format)}`).join(", ")}`
      : "";

  const summary =
    data.length > 0
      ? `${label}. ${data.length} folded ${bands}-band horizon tracks across ${count} steps.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="horizon-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={data.length === 0 || count < 2}
      emptyMessage={emptyMessage}
      className={className}
      {...props}
    >
      {({ width, height: h }) => {
        const labelW = Math.min(76, Math.max(52, width * 0.2));
        const innerW = Math.max(60, width - labelW - 8);
        const gap = 6;
        const rowH = Math.max(22, (h - gap * Math.max(0, data.length - 1)) / Math.max(1, data.length));
        const xFor = (i: number) => (count <= 1 ? innerW / 2 : (i / (count - 1)) * innerW);
        const activeX = activeIndex != null ? xFor(activeIndex) : 0;

        const posTints = bands === 2 ? [32, 72] : [22, 50, 82];
        const negTints = bands === 2 ? [32, 72] : [22, 50, 82];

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
                setActiveIndex(findNearestIndex(e.clientX - rect.left - labelW, innerW, count));
              }}
              onPointerLeave={() => setActiveIndex(null)}
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <defs>
                {data.map((row, ri) => (
                  <clipPath key={row.id} id={`${uid}-clip-${ri}`}>
                    <rect x={0} y={0} width={innerW} height={rowH} rx={5} />
                  </clipPath>
                ))}
              </defs>

              {data.map((row, ri) => {
                const yOff = ri * (rowH + gap);
                const vals = row.values;

                return (
                  <g key={row.id} transform={`translate(0,${yOff})`}>
                    <text
                      x={labelW - 8}
                      y={rowH / 2}
                      dy="0.34em"
                      textAnchor="end"
                      fontSize={11}
                      fontWeight={500}
                      fill="var(--muted-foreground)"
                    >
                      {truncateLabel(row.label, width < 310 ? 7 : 10)}
                    </text>

                    <g transform={`translate(${labelW},0)`}>
                      <rect x={0} y={0} width={innerW} height={rowH} rx={5} fill="var(--tray)" />
                      <g clipPath={`url(#${uid}-clip-${ri})`}>
                        {/* Positive folded bands (anchored at bottom) */}
                        {posTints.map((tint, bi) => {
                          const pts = vals.map((v, i) => {
                            const excess = Math.max(0, v - bi * bandStep);
                            const y = rowH - Math.min(1, excess / bandStep) * rowH;
                            return { x: xFor(i), y };
                          });
                          const d =
                            d3Area<(typeof pts)[number]>()
                              .x((p) => p.x)
                              .y0(rowH)
                              .y1((p) => p.y)
                              .curve(curveMonotoneX)(pts) ?? "";
                          return <path key={`p-${bi}`} d={d} fill={mixColor(positiveColor, tint, "var(--tray)")} />;
                        })}

                        {/* Negative folded bands (anchored at top, inverted) */}
                        {negTints.map((tint, bi) => {
                          const pts = vals.map((v, i) => {
                            const excess = Math.max(0, -v - bi * bandStep);
                            const y = Math.min(1, excess / bandStep) * rowH;
                            return { x: xFor(i), y };
                          });
                          const d =
                            d3Area<(typeof pts)[number]>()
                              .x((p) => p.x)
                              .y0(0)
                              .y1((p) => p.y)
                              .curve(curveMonotoneX)(pts) ?? "";
                          return <path key={`n-${bi}`} d={d} fill={mixColor(negativeColor, tint, "var(--tray)")} />;
                        })}
                      </g>
                      <rect x={0} y={0} width={innerW} height={rowH} rx={5} fill="none" stroke="var(--border)" strokeWidth={1} />
                    </g>
                  </g>
                );
              })}

              {activeIndex != null ? (
                <line
                  x1={labelW + activeX}
                  x2={labelW + activeX}
                  y1={0}
                  y2={h}
                  stroke="var(--foreground)"
                  strokeWidth={1}
                  strokeDasharray="2 2"
                  pointerEvents="none"
                />
              ) : null}
            </svg>

            <ChartTooltip
              open={activeIndex != null}
              x={labelW + activeX}
              y={8}
              containerWidth={width}
              title={activeXLabel}
              entries={data.map((row) => {
                const v = row.values[activeIndex ?? 0] ?? 0;
                return {
                  key: row.id,
                  label: row.label,
                  value: `${v > 0 ? "+" : ""}${formatChartValue(v, format)}`,
                  color: v >= 0 ? positiveColor : negativeColor,
                };
              })}
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
