"use client";

import { area as d3Area, curveMonotoneX, line as d3Line } from "d3-shape";
import { motion, useReducedMotion } from "motion/react";
import { useId, type ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import {
  ChartAxisX,
  ChartAxisY,
  ChartCrosshair,
  ChartFrame,
  ChartGrid,
  ChartLegend,
  ChartPatternDefs,
  ChartTooltip,
} from "@/lib/chart-frame";
import { buildBandScale, buildLinearYScale, computeNumericDomain, findNearestIndex, getSmartLinearTicks } from "@/lib/chart-scales";
import {
  buildDataSummary,
  estimateYAxisWidth,
  formatChartValue,
  getSeriesColor,
  mixColor,
  readIndexLabel,
  readNumeric,
  thinTickIndices,
  type ChartDatum,
  type ChartFormat,
  type ChartSeries,
} from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type ComposedSeries = ChartSeries & {
  type: "bar" | "line" | "area";
  dashed?: boolean;
};

export type ComposedChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly ChartDatum[];
  series: readonly ComposedSeries[];
  index: string;
  format?: ChartFormat;
  height?: number;
  label?: string;
  showGrid?: boolean;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

/** Combines bars, areas and lines on one shared Y scale with a single unit. */
export function ComposedChart({
  data,
  series,
  index,
  format = "number",
  height = 220,
  label = "Composed chart",
  showGrid = true,
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: ComposedChartProps) {
  const uid = useId().replace(/:/g, "");
  const reduced = useReducedMotion();
  const { activeIndex, setActiveIndex, hoveredSeries, setHoveredSeries, onKeyDown, onFocus, onBlur } =
    useChartInteraction({ count: data.length });

  const labels = data.map((d, i) => readIndexLabel(d, index) || String(i));
  const domain = computeNumericDomain(
    data.flatMap((row) => series.map((s) => readNumeric(row, s.key))),
    { zeroBaseline: true },
  );

  const activeDatum = activeIndex != null ? data[activeIndex] : undefined;
  const activeLabel = activeIndex != null ? (labels[activeIndex] ?? "") : "";
  const announcement =
    activeDatum != null
      ? `${activeLabel}: ${series.map((s) => `${s.label} ${formatChartValue(readNumeric(activeDatum, s.key), format)}`).join(", ")}`
      : "";

  const summary = buildDataSummary(label, data, index, series, format);

  const barSeries = series.map((s, si) => ({ s, si })).filter((x) => x.s.type === "bar");
  const areaSeries = series.map((s, si) => ({ s, si })).filter((x) => x.s.type === "area");
  const lineSeries = series.map((s, si) => ({ s, si })).filter((x) => x.s.type === "line");

  return (
    <ChartFrame
      data-slot="composed-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={data.length === 0 || series.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showLegend && series.length > 1 ? (
          <ChartLegend series={series} hoveredSeries={hoveredSeries} onHoverSeries={setHoveredSeries} />
        ) : undefined
      }
      {...props}
    >
      {({ width, height: h }) => {
        const provisionalY = buildLinearYScale(domain, Math.max(40, h - 36), 4);
        const marginLeft = estimateYAxisWidth(getSmartLinearTicks(provisionalY, 4), format);
        const margin = { top: 10, right: 12, bottom: 26, left: marginLeft };
        const innerW = Math.max(1, width - margin.left - margin.right);
        const innerH = Math.max(1, h - margin.top - margin.bottom);

        const xBand = buildBandScale(labels, innerW, 0.3, 0.14);
        const band = xBand.bandwidth();
        const xCenter = (i: number) => (xBand(labels[i]!) ?? 0) + band / 2;
        const yScale = buildLinearYScale(domain, innerH, 4);
        const zeroY = yScale(0);

        const yTicks = getSmartLinearTicks(yScale, 4).map((value) => ({ value, pos: yScale(value) }));
        const maxXTicks = Math.max(2, Math.floor(innerW / 58));
        const xTicks = thinTickIndices(labels.length, maxXTicks).map((i) => ({
          pos: xCenter(i),
          label: labels[i]!,
        }));

        const barGap = barSeries.length > 1 ? 3 : 0;
        const barW = barSeries.length > 0 ? Math.max(3, (band - barGap * (barSeries.length - 1)) / barSeries.length) : band;
        const activeX = activeIndex != null ? xCenter(activeIndex) : 0;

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
              <ChartPatternDefs idPrefix={uid} series={series} />

              <g transform={`translate(${margin.left},${margin.top})`}>
                {showGrid ? <ChartGrid width={innerW} height={innerH} yTicks={yTicks} /> : null}

                {areaSeries.map(({ s, si }) => {
                  const color = getSeriesColor(si, s.color);
                  const dimmed = hoveredSeries != null && hoveredSeries !== s.key;
                  const pts = data.map((row, di) => ({ x: xCenter(di), y: yScale(readNumeric(row, s.key)) }));
                  const areaD =
                    data.length > 1
                      ? d3Area<(typeof pts)[number]>()
                          .x((p) => p.x)
                          .y0(zeroY)
                          .y1((p) => p.y)
                          .curve(curveMonotoneX)(pts) ?? ""
                      : "";
                  const lineD =
                    data.length > 1
                      ? d3Line<(typeof pts)[number]>()
                          .x((p) => p.x)
                          .y((p) => p.y)
                          .curve(curveMonotoneX)(pts) ?? ""
                      : "";

                  return (
                    <g key={s.key} style={{ opacity: dimmed ? 0.2 : 1, transition: "opacity 150ms ease" }}>
                      {areaD ? <path d={areaD} fill={`url(#${uid}-grad-${si})`} /> : null}
                      {lineD ? <path d={lineD} fill="none" stroke={color} strokeWidth={1.6} /> : null}
                    </g>
                  );
                })}

                {barSeries.map(({ s, si }, bi) => {
                  const color = getSeriesColor(si, s.color);
                  const dimmed = hoveredSeries != null && hoveredSeries !== s.key;
                  return (
                    <g key={s.key} style={{ opacity: dimmed ? 0.2 : 1, transition: "opacity 150ms ease" }}>
                      {data.map((row, di) => {
                        const v = readNumeric(row, s.key);
                        const bx = (xBand(labels[di]!) ?? 0) + bi * (barW + barGap);
                        const by = Math.min(zeroY, yScale(v));
                        const bh = Math.abs(yScale(v) - zeroY);
                        if (bh <= 0.4) return null;
                        return (
                          <motion.rect
                            key={di}
                            x={bx}
                            y={by}
                            width={barW}
                            height={bh}
                            rx={Math.min(4, barW / 2, bh / 2)}
                            fill={mixColor(color, 82)}
                            style={{ transformOrigin: `${bx + barW / 2}px ${zeroY}px` }}
                            initial={reduced ? false : { scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={reduced ? instant : { ...motionPresets.settle, delay: Math.min(0.2, di * 0.02) }}
                          />
                        );
                      })}
                    </g>
                  );
                })}

                {lineSeries.map(({ s, si }) => {
                  const color = getSeriesColor(si, s.color);
                  const dimmed = hoveredSeries != null && hoveredSeries !== s.key;
                  const pts = data.map((row, di) => ({ x: xCenter(di), y: yScale(readNumeric(row, s.key)) }));
                  const lineD =
                    data.length > 1
                      ? d3Line<(typeof pts)[number]>()
                          .x((p) => p.x)
                          .y((p) => p.y)
                          .curve(curveMonotoneX)(pts) ?? ""
                      : "";

                  return (
                    <g key={s.key} style={{ opacity: dimmed ? 0.2 : 1, transition: "opacity 150ms ease" }}>
                      {lineD ? (
                        <motion.path
                          d={lineD}
                          fill="none"
                          stroke={color}
                          strokeWidth={2}
                          strokeDasharray={s.dashed ? "4 4" : undefined}
                          strokeLinecap="round"
                          initial={reduced ? false : s.dashed ? { opacity: 0 } : { pathLength: 0 }}
                          animate={s.dashed ? { opacity: 1 } : { pathLength: 1 }}
                          transition={reduced ? instant : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        />
                      ) : null}
                    </g>
                  );
                })}

                {activeIndex != null && activeDatum ? (
                  <ChartCrosshair
                    x={activeX}
                    height={innerH}
                    points={series.map((s, si) => ({
                      y: yScale(readNumeric(activeDatum, s.key)),
                      color: getSeriesColor(si, s.color),
                      dimmed: hoveredSeries != null && hoveredSeries !== s.key,
                    }))}
                  />
                ) : null}

                <ChartAxisY ticks={yTicks} format={format} />
                <ChartAxisX ticks={xTicks} y={innerH} maxLabelChars={innerW < 280 ? 6 : 10} />
              </g>
            </svg>

            <ChartTooltip
              open={activeIndex != null && activeDatum != null}
              x={margin.left + activeX}
              containerWidth={width}
              title={activeLabel}
              entries={series.map((s, si) => ({
                key: s.key,
                label: s.label,
                value: formatChartValue(readNumeric(activeDatum, s.key), format),
                color: getSeriesColor(si, s.color),
                dimmed: hoveredSeries != null && hoveredSeries !== s.key,
              }))}
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
