"use client";

import { area as d3Area, curveMonotoneX, line as d3Line } from "d3-shape";
import { useId, useRef, useState, type ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import {
  ChartAxisX,
  ChartAxisY,
  ChartCrosshair,
  ChartFrame,
  ChartGrid,
  ChartPatternDefs,
  ChartTooltip,
} from "@/lib/chart-frame";
import { buildLinearYScale, computeNumericDomain, findNearestIndex, getSmartLinearTicks } from "@/lib/chart-scales";
import {
  buildDataSummary,
  estimateYAxisWidth,
  formatChartValue,
  getSeriesColor,
  readIndexLabel,
  readNumeric,
  thinTickIndices,
  type ChartDatum,
  type ChartFormat,
  type ChartSeries,
} from "@/lib/chart-utils";

export type BrushRange = [number, number];

export type BrushChartProps = Omit<ComponentProps<"figure">, "children" | "defaultValue"> & {
  data: readonly ChartDatum[];
  series: readonly ChartSeries[];
  index: string;
  format?: ChartFormat;
  height?: number;
  label?: string;
  value?: BrushRange;
  defaultValue?: BrushRange;
  onValueChange?: (range: BrushRange) => void;
  loading?: boolean;
  emptyMessage?: string;
};

/** Focus + context chart with a draggable overview brush to zoom into any time window. */
export function BrushChart({
  data,
  series,
  index,
  format = "number",
  height = 240,
  label = "Brush chart",
  value,
  defaultValue,
  onValueChange,
  loading = false,
  emptyMessage,
  className,
  ...props
}: BrushChartProps) {
  const uid = useId().replace(/:/g, "");
  const lastIdx = Math.max(0, data.length - 1);
  const initialRange: BrushRange = defaultValue ?? [Math.floor(lastIdx * 0.35), lastIdx];
  const [internalRange, setInternalRange] = useState<BrushRange>(initialRange);
  const dragMode = useRef<null | { kind: "left" | "right" | "move"; startX: number; orig: BrushRange }>(null);

  const rawRange = value ?? internalRange;
  const start = Math.max(0, Math.min(lastIdx, Math.min(rawRange[0], rawRange[1])));
  const end = Math.max(start, Math.min(lastIdx, Math.max(rawRange[0], rawRange[1])));
  const visible = data.slice(start, end + 1);

  const updateRange = (next: BrushRange) => {
    const lo = Math.max(0, Math.min(lastIdx - 1, Math.min(next[0], next[1])));
    const hi = Math.max(lo + 1, Math.min(lastIdx, Math.max(next[0], next[1])));
    const clamped: BrushRange = data.length <= 1 ? [0, 0] : [lo, hi];
    if (value == null) setInternalRange(clamped);
    onValueChange?.(clamped);
  };

  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: visible.length });

  const mainDomain = computeNumericDomain(
    visible.flatMap((r) => series.map((s) => readNumeric(r, s.key))),
    { zeroBaseline: false, padding: 0.1 },
  );
  const fullDomain = computeNumericDomain(
    data.flatMap((r) => series.map((s) => readNumeric(r, s.key))),
    { zeroBaseline: false, padding: 0.08 },
  );

  const activeDatum = activeIndex != null ? visible[activeIndex] : undefined;
  const activeLabel = readIndexLabel(activeDatum, index);
  const announcement =
    activeDatum != null
      ? `${activeLabel}: ${series.map((s) => `${s.label} ${formatChartValue(readNumeric(activeDatum, s.key), format)}`).join(", ")}`
      : "";
  const summary = buildDataSummary(label, visible, index, series, format);

  return (
    <ChartFrame
      data-slot="brush-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={data.length === 0 || series.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      {...props}
    >
      {({ width, height: h }) => {
        const overviewH = 38;
        const gapH = 12;
        const mainH = Math.max(80, h - overviewH - gapH);

        const provisionalY = buildLinearYScale(mainDomain, Math.max(40, mainH - 34), 4);
        const marginLeft = estimateYAxisWidth(getSmartLinearTicks(provisionalY, 4), format);
        const margin = { top: 8, right: 12, bottom: 24, left: marginLeft };
        const innerW = Math.max(40, width - margin.left - margin.right);
        const innerMainH = Math.max(30, mainH - margin.top - margin.bottom);

        const yScale = buildLinearYScale(mainDomain, innerMainH, 4);
        const yTicks = getSmartLinearTicks(yScale, 4).map((v) => ({ value: v, pos: yScale(v) }));
        const xMain = (i: number) => (visible.length <= 1 ? innerW / 2 : (i / (visible.length - 1)) * innerW);

        const maxXTicks = Math.max(2, Math.floor(innerW / 62));
        const xTicks = thinTickIndices(visible.length, maxXTicks).map((i) => ({
          pos: xMain(i),
          label: readIndexLabel(visible[i], index),
        }));

        const xFull = (i: number) => (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
        const yFull = buildLinearYScale(fullDomain, overviewH - 10, 2);

        const selX0 = xFull(start);
        const selX1 = xFull(end);
        const activeX = activeIndex != null ? xMain(activeIndex) : 0;

        const onBrushMove = (clientX: number, rectLeft: number) => {
          const drag = dragMode.current;
          if (!drag || data.length <= 1) return;
          const dx = clientX - drag.startX;
          const deltaIdx = Math.round((dx / innerW) * (data.length - 1));
          if (drag.kind === "left") {
            updateRange([Math.min(drag.orig[1] - 1, drag.orig[0] + deltaIdx), drag.orig[1]]);
          } else if (drag.kind === "right") {
            updateRange([drag.orig[0], Math.max(drag.orig[0] + 1, drag.orig[1] + deltaIdx)]);
          } else {
            const span = drag.orig[1] - drag.orig[0];
            const nextStart = Math.max(0, Math.min(data.length - 1 - span, drag.orig[0] + deltaIdx));
            updateRange([nextStart, nextStart + span]);
          }
          void rectLeft;
        };

        return (
          <div className="relative flex h-full w-full flex-col">
            <svg
              width={width}
              height={mainH}
              role="img"
              aria-label={label}
              tabIndex={0}
              onKeyDown={onKeyDown}
              onFocus={onFocus}
              onBlur={onBlur}
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setActiveIndex(findNearestIndex(e.clientX - rect.left - margin.left, innerW, visible.length));
              }}
              onPointerLeave={() => setActiveIndex(null)}
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <ChartPatternDefs idPrefix={uid} series={series} />
              <g transform={`translate(${margin.left},${margin.top})`}>
                <ChartGrid width={innerW} height={innerMainH} yTicks={yTicks} />

                {series.map((s, si) => {
                  const color = getSeriesColor(si, s.color);
                  const pts = visible.map((row, di) => ({ x: xMain(di), y: yScale(readNumeric(row, s.key)) }));
                  const areaD =
                    pts.length > 1
                      ? d3Area<(typeof pts)[number]>()
                          .x((p) => p.x)
                          .y0(innerMainH)
                          .y1((p) => p.y)
                          .curve(curveMonotoneX)(pts) ?? ""
                      : "";
                  const lineD =
                    pts.length > 1
                      ? d3Line<(typeof pts)[number]>()
                          .x((p) => p.x)
                          .y((p) => p.y)
                          .curve(curveMonotoneX)(pts) ?? ""
                      : "";
                  return (
                    <g key={s.key}>
                      {areaD ? <path d={areaD} fill={`url(#${uid}-grad-${si})`} /> : null}
                      {lineD ? <path d={lineD} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" /> : null}
                    </g>
                  );
                })}

                {activeIndex != null && activeDatum ? (
                  <ChartCrosshair
                    x={activeX}
                    height={innerMainH}
                    points={series.map((s, si) => ({
                      y: yScale(readNumeric(activeDatum, s.key)),
                      color: getSeriesColor(si, s.color),
                    }))}
                  />
                ) : null}

                <ChartAxisY ticks={yTicks} format={format} />
                <ChartAxisX ticks={xTicks} y={innerMainH} maxLabelChars={innerW < 280 ? 5 : 8} />
              </g>
            </svg>

            {/* Overview brush strip */}
            <svg
              width={width}
              height={overviewH}
              style={{ marginTop: gapH }}
              aria-label="Timeline zoom window"
              onPointerMove={(e) => {
                if (!dragMode.current) return;
                onBrushMove(e.clientX, e.currentTarget.getBoundingClientRect().left);
              }}
              onPointerUp={() => {
                dragMode.current = null;
              }}
              onPointerLeave={() => {
                dragMode.current = null;
              }}
              className="block touch-none overflow-visible"
            >
              <g transform={`translate(${margin.left},0)`}>
                <rect x={0} y={0} width={innerW} height={overviewH} rx={8} fill="var(--tray)" stroke="var(--border)" />

                {series[0] ? (
                  <path
                    d={
                      d3Line<ChartDatum>()
                        .x((_, i) => xFull(i))
                        .y((d) => 5 + yFull(readNumeric(d, series[0]!.key)))
                        .curve(curveMonotoneX)([...data]) ?? ""
                    }
                    fill="none"
                    stroke="var(--muted-foreground)"
                    strokeWidth={1.25}
                    opacity={0.55}
                  />
                ) : null}

                {/* Selected brush window */}
                <rect
                  x={selX0}
                  y={1}
                  width={Math.max(8, selX1 - selX0)}
                  height={overviewH - 2}
                  rx={6}
                  fill="var(--brand)"
                  fillOpacity={0.14}
                  stroke="var(--brand)"
                  strokeWidth={1.25}
                  style={{ cursor: "grab" }}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    dragMode.current = { kind: "move", startX: e.clientX, orig: [start, end] };
                  }}
                />

                {/* Left & right resize handles */}
                {[
                  { kind: "left" as const, x: selX0 },
                  { kind: "right" as const, x: selX1 },
                ].map((handle) => (
                  <g
                    key={handle.kind}
                    style={{ cursor: "ew-resize" }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      dragMode.current = { kind: handle.kind, startX: e.clientX, orig: [start, end] };
                    }}
                  >
                    <rect x={handle.x - 4} y={8} width={8} height={overviewH - 16} rx={3} fill="var(--card)" stroke="var(--brand)" strokeWidth={1.5} />
                    <line x1={handle.x} x2={handle.x} y1={13} y2={overviewH - 13} stroke="var(--brand)" strokeWidth={1.2} />
                  </g>
                ))}
              </g>
            </svg>

            <ChartTooltip
              open={activeDatum != null}
              x={margin.left + activeX}
              containerWidth={width}
              title={activeLabel}
              entries={series.map((s, si) => ({
                key: s.key,
                label: s.label,
                value: formatChartValue(readNumeric(activeDatum, s.key), format),
                color: getSeriesColor(si, s.color),
              }))}
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
