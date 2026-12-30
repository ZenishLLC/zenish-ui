"use client";

import { area as d3Area, curveMonotoneX, line as d3Line } from "d3-shape";
import { useId, type ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame } from "@/lib/chart-frame";
import { buildLinearYScale, computeNumericDomain, findNearestIndex } from "@/lib/chart-scales";
import { formatChartValue, getSeriesColor, type ChartFormat } from "@/lib/chart-utils";

export type SmallMultipleSeries = {
  id: string;
  label: string;
  values: readonly number[];
  color?: string;
};

export type SmallMultiplesProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly SmallMultipleSeries[];
  xLabels?: readonly string[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  columns?: 2 | 3;
  loading?: boolean;
  emptyMessage?: string;
};

/** Synchronized grid of mini area charts sharing one Y scale and linked crosshair. */
export function SmallMultiples({
  data,
  xLabels,
  format = "compact",
  height = 216,
  label = "Small multiples",
  columns = 2,
  loading = false,
  emptyMessage,
  className,
  ...props
}: SmallMultiplesProps) {
  const uid = useId().replace(/:/g, "");
  const count = Math.max(0, ...data.map((d) => d.values.length));
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count });

  const sharedDomain = computeNumericDomain(
    data.flatMap((s) => s.values),
    { zeroBaseline: true, padding: 0.1 },
  );

  const activeStep = activeIndex != null ? (xLabels?.[activeIndex] ?? `#${activeIndex + 1}`) : "";
  const announcement =
    activeIndex != null
      ? `${activeStep}: ${data.map((s) => `${s.label} ${formatChartValue(s.values[activeIndex] ?? 0, format)}`).join(", ")}`
      : "";

  const summary =
    data.length > 0
      ? `${label}. ${data.length} synchronized series sharing one scale across ${count} steps.`
      : `${label}. No series available.`;

  return (
    <ChartFrame
      data-slot="small-multiples"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={data.length === 0 || count === 0}
      emptyMessage={emptyMessage}
      className={className}
      {...props}
    >
      {({ width }) => {
        const cols = width < 300 ? 2 : columns;
        const rows = Math.max(1, Math.ceil(data.length / cols));
        const chartH = Math.max(46, Math.floor((height - (rows - 1) * 8) / rows) - 34);

        return (
          <div
            tabIndex={0}
            role="group"
            aria-label={label}
            onKeyDown={onKeyDown}
            onFocus={onFocus}
            onBlur={onBlur}
            onPointerLeave={() => setActiveIndex(null)}
            className="grid h-full w-full gap-2 rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {data.map((series, si) => {
              const color = getSeriesColor(si, series.color);
              const vals = series.values;
              const shownIdx = activeIndex ?? Math.max(0, vals.length - 1);
              const shownVal = vals[shownIdx] ?? 0;

              const svgW = Math.max(80, Math.floor((width - (cols - 1) * 8) / cols) - 18);
              const pad = 4;
              const innerW = Math.max(20, svgW - pad * 2);
              const innerH = Math.max(20, chartH - pad * 2);
              const yScale = buildLinearYScale(sharedDomain, innerH, 2);
              const xFor = (i: number) => (vals.length <= 1 ? innerW / 2 : (i / (vals.length - 1)) * innerW);
              const pts = vals.map((v, i) => ({ x: xFor(i), y: yScale(v) }));

              const lineD =
                pts.length > 1
                  ? d3Line<(typeof pts)[number]>()
                      .x((p) => p.x)
                      .y((p) => p.y)
                      .curve(curveMonotoneX)(pts) ?? ""
                  : "";
              const areaD =
                pts.length > 1
                  ? d3Area<(typeof pts)[number]>()
                      .x((p) => p.x)
                      .y0(innerH)
                      .y1((p) => p.y)
                      .curve(curveMonotoneX)(pts) ?? ""
                  : "";

              return (
                <div
                  key={series.id}
                  className="flex min-w-0 flex-col justify-between rounded-xl border border-border bg-tray/50 px-2.5 py-2"
                >
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-muted-foreground">{series.label}</span>
                    <span className="shrink-0 font-semibold text-foreground tabular-nums">
                      {formatChartValue(shownVal, format)}
                    </span>
                  </div>

                  <svg
                    viewBox={`0 0 ${svgW} ${chartH}`}
                    className="mt-1 block h-full w-full overflow-visible"
                    aria-hidden="true"
                    onPointerMove={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setActiveIndex(findNearestIndex(e.clientX - rect.left, rect.width, vals.length));
                    }}
                  >
                    <defs>
                      <linearGradient id={`${uid}-sm-${si}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={color} stopOpacity={0.28} />
                        <stop offset="100%" stopColor={color} stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <g transform={`translate(${pad},${pad})`}>
                      {areaD ? <path d={areaD} fill={`url(#${uid}-sm-${si})`} /> : null}
                      {lineD ? (
                        <path d={lineD} fill="none" stroke={color} strokeWidth={1.65} strokeLinecap="round" />
                      ) : null}
                      {activeIndex != null && pts[activeIndex] ? (
                        <g>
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
                            r={3}
                            fill={color}
                            stroke="var(--card)"
                            strokeWidth={1.5}
                          />
                        </g>
                      ) : null}
                    </g>
                  </svg>
                </div>
              );
            })}
          </div>
        );
      }}
    </ChartFrame>
  );
}
