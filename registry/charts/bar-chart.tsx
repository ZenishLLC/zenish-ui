"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, type ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import {
  ChartAxisX,
  ChartAxisY,
  ChartFrame,
  ChartGrid,
  ChartLegend,
  ChartPatternDefs,
  ChartTooltip,
} from "@/lib/chart-frame";
import {
  buildBandScale,
  buildLinearXScale,
  buildLinearYScale,
  computeNumericDomain,
  computeStackedDomain,
  findNearestIndex,
  getSmartLinearTicks,
} from "@/lib/chart-scales";
import {
  buildDataSummary,
  estimateYAxisWidth,
  formatAxisTick,
  formatChartValue,
  getSeriesColor,
  mixColor,
  readIndexLabel,
  readNumeric,
  thinTickIndices,
  truncateLabel,
  type ChartDatum,
  type ChartFormat,
  type ChartSeries,
} from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type BarFill = "solid" | "hatched" | "duotone" | "gradient" | "blocks";

export type BarChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly ChartDatum[];
  series: readonly ChartSeries[];
  index: string;
  format?: ChartFormat;
  height?: number;
  label?: string;
  layout?: "grouped" | "stacked" | "percent";
  orientation?: "vertical" | "horizontal";
  fill?: BarFill;
  highlightMax?: boolean;
  radius?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

export function BarChart({
  data,
  series,
  index,
  format = "number",
  height = 220,
  label = "Bar chart",
  layout = "grouped",
  orientation = "vertical",
  fill = "solid",
  highlightMax = false,
  radius = 4,
  showGrid = true,
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: BarChartProps) {
  const uid = useId().replace(/:/g, "");
  const reduced = useReducedMotion();
  const isStacked = layout === "stacked" || layout === "percent";
  const isPercent = layout === "percent";
  const effectiveFormat: ChartFormat = isPercent ? "percent" : format;
  const { activeIndex, setActiveIndex, hoveredSeries, setHoveredSeries, onKeyDown, onFocus, onBlur } =
    useChartInteraction({ count: data.length });

  const keys = series.map((s) => s.key);
  const labels = data.map((d, i) => readIndexLabel(d, index) || String(i));
  const values = data.map((row) => {
    const raw = keys.map((k) => readNumeric(row, k));
    if (!isPercent) return raw;
    const total = raw.reduce((sum, v) => sum + Math.max(0, v), 0);
    return total > 0 ? raw.map((v) => (Math.max(0, v) / total) * 100) : raw.map(() => 0);
  });

  const rowTotals = values.map((row) => row.reduce((a, b) => a + b, 0));
  const maxIndex = rowTotals.length > 0 ? rowTotals.indexOf(Math.max(...rowTotals)) : -1;

  const domain = isStacked
    ? computeStackedDomain(data, keys, { percent: isPercent })
    : computeNumericDomain(values.flat(), { zeroBaseline: true });

  const activeLabel = activeIndex != null ? (labels[activeIndex] ?? "") : "";
  const activeVals = activeIndex != null ? values[activeIndex] : undefined;
  const announcement =
    activeIndex != null && activeVals
      ? `${activeLabel}: ${series.map((s, i) => `${s.label} ${formatChartValue(activeVals[i] ?? 0, effectiveFormat)}`).join(", ")}`
      : "";

  const summary = buildDataSummary(label, data, index, series, effectiveFormat);

  const resolveFill = (si: number, color: string, isDimPeak: boolean) => {
    if (isDimPeak) return mixColor(color, 26);
    if (fill === "hatched") return `url(#${uid}-hatched-${si})`;
    if (fill === "duotone") return `url(#${uid}-duotone-${si})`;
    if (fill === "gradient") return `url(#${uid}-bargrad-${si})`;
    return color;
  };

  return (
    <ChartFrame
      data-slot="bar-chart"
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
        const horizontal = orientation === "horizontal";
        const longestCat = labels.reduce((m, l) => Math.max(m, Math.min(12, l.length)), 4);
        const provisionalValScale = buildLinearYScale(domain, Math.max(40, h - 36), 4);
        const marginLeft = horizontal
          ? Math.min(96, Math.max(52, Math.ceil(longestCat * 6.8) + 12))
          : estimateYAxisWidth(getSmartLinearTicks(provisionalValScale, 4), effectiveFormat);
        const margin = { top: 10, right: 14, bottom: 26, left: marginLeft };
        const innerW = Math.max(1, width - margin.left - margin.right);
        const innerH = Math.max(1, h - margin.top - margin.bottom);

        const catScale = buildBandScale(labels, horizontal ? innerH : innerW, 0.28, 0.14);
        const band = catScale.bandwidth();
        const subGap = series.length > 1 ? 3 : 0;
        const subWidth = isStacked ? band : Math.max(2, (band - subGap * (series.length - 1)) / series.length);

        const yScale = horizontal ? null : buildLinearYScale(domain, innerH, 4);
        const xScale = horizontal ? buildLinearXScale(domain, innerW, Math.max(3, Math.floor(innerW / 70))) : null;

        const valueTicks = horizontal
          ? getSmartLinearTicks(xScale!, Math.max(3, Math.floor(innerW / 72))).map((v) => ({ value: v, pos: xScale!(v) }))
          : getSmartLinearTicks(yScale!, 4).map((v) => ({ value: v, pos: yScale!(v) }));

        const maxCatTicks = horizontal ? labels.length : Math.max(2, Math.floor(innerW / Math.max(30, Math.min(10, Math.max(...labels.map((label) => label.length))) * 6 + 12)));
        const catTicks = thinTickIndices(labels.length, maxCatTicks).map((i) => ({
          pos: (catScale(labels[i]!) ?? 0) + band / 2,
          label: labels[i]!,
        }));
        // A label may use the whole gap to the next one, at about 6.2px a character.
        const labelRoom = Math.max(4, Math.floor(((catTicks.length > 1 ? catTicks[1]!.pos - catTicks[0]!.pos : innerW) - 6) / 6.2));

        const zeroPos = horizontal ? xScale!(0) : yScale!(0);
        const activeCenter = activeIndex != null ? (catScale(labels[activeIndex]!) ?? 0) + band / 2 : 0;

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
                const offset = horizontal ? e.clientY - rect.top - margin.top : e.clientX - rect.left - margin.left;
                setActiveIndex(findNearestIndex(offset, horizontal ? innerH : innerW, data.length));
              }}
              onPointerLeave={() => setActiveIndex(null)}
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <ChartPatternDefs idPrefix={uid} series={series} vertical={!horizontal} />

              <g transform={`translate(${margin.left},${margin.top})`}>
                {showGrid ? (
                  <ChartGrid
                    width={innerW}
                    height={innerH}
                    yTicks={horizontal ? [] : valueTicks}
                    xTicks={horizontal ? valueTicks : []}
                  />
                ) : null}

                {activeIndex != null ? (
                  horizontal ? (
                    <rect
                      x={0}
                      y={(catScale(labels[activeIndex]!) ?? 0) - 3}
                      width={innerW}
                      height={band + 6}
                      rx={6}
                      fill="var(--accent)"
                    />
                  ) : (
                    <rect
                      x={(catScale(labels[activeIndex]!) ?? 0) - 3}
                      y={0}
                      width={band + 6}
                      height={innerH}
                      rx={6}
                      fill="var(--accent)"
                    />
                  )
                ) : null}

                {data.map((_, di) => {
                  const catPos = catScale(labels[di]!) ?? 0;
                  const row = values[di] ?? [];
                  const isDimPeak = highlightMax && di !== maxIndex;
                  let posAcc = 0;
                  let negAcc = 0;

                  return (
                    <g key={di}>
                      {series.map((s, si) => {
                        const v = row[si] ?? 0;
                        const color = getSeriesColor(si, s.color);
                        const dimmed = hoveredSeries != null && hoveredSeries !== s.key;
                        const barFill = resolveFill(si, color, isDimPeak);

                        let startVal = 0;
                        let endVal = v;
                        if (isStacked) {
                          if (v >= 0) {
                            startVal = posAcc;
                            posAcc += v;
                            endVal = posAcc;
                          } else {
                            startVal = negAcc;
                            negAcc += v;
                            endVal = negAcc;
                          }
                        }

                        const rx = horizontal
                          ? Math.min(xScale!(startVal), xScale!(endVal))
                          : catPos + (isStacked ? 0 : si * (subWidth + subGap));
                        const rw = horizontal ? Math.abs(xScale!(endVal) - xScale!(startVal)) : subWidth;
                        const ry = horizontal
                          ? catPos + (isStacked ? 0 : si * (subWidth + subGap))
                          : Math.min(yScale!(startVal), yScale!(endVal));
                        const rh = horizontal ? subWidth : Math.abs(yScale!(endVal) - yScale!(startVal));

                        if (rw <= 0.4 || rh <= 0.4) return null;

                        if (fill === "blocks") {
                          const step = 6;
                          const gap = 2;
                          const count = Math.max(1, Math.floor((horizontal ? rw : rh) / step));
                          return (
                            <g key={s.key} style={{ opacity: dimmed ? 0.22 : 1, transition: "opacity 150ms ease" }}>
                              {Array.from({ length: count }, (__, bi) => {
                                const bx = horizontal ? rx + bi * step : rx;
                                const by = horizontal ? ry : ry + rh - (bi + 1) * step + gap;
                                const bw = horizontal ? step - gap : rw;
                                const bh = horizontal ? rh : step - gap;
                                return (
                                  <rect
                                    key={bi}
                                    x={bx}
                                    y={by}
                                    width={Math.max(1, bw)}
                                    height={Math.max(1, bh)}
                                    rx={1.5}
                                    fill={isDimPeak ? mixColor(color, 26) : color}
                                  />
                                );
                              })}
                            </g>
                          );
                        }

                        const corner = Math.min(radius, rw / 2, rh / 2);

                        return (
                          <motion.rect
                            key={s.key}
                            x={rx}
                            y={ry}
                            width={rw}
                            height={rh}
                            rx={corner}
                            fill={barFill}
                            style={{
                              opacity: dimmed ? 0.22 : 1,
                              transition: "opacity 150ms ease",
                              transformOrigin: horizontal ? `${zeroPos}px ${ry + rh / 2}px` : `${rx + rw / 2}px ${zeroPos}px`,
                            }}
                            initial={reduced ? false : horizontal ? { scaleX: 0 } : { scaleY: 0 }}
                            animate={horizontal ? { scaleX: 1 } : { scaleY: 1 }}
                            transition={reduced ? instant : { ...motionPresets.settle, delay: Math.min(0.25, di * 0.025) }}
                          />
                        );
                      })}
                    </g>
                  );
                })}

                {horizontal ? (
                  <>
                    <g aria-hidden="true">
                      {catTicks.map((t, i) => (
                        <text
                          key={i}
                          x={-8}
                          y={t.pos}
                          dy="0.32em"
                          textAnchor="end"
                          fontSize={11}
                          fill="var(--muted-foreground)"
                        >
                          {truncateLabel(t.label, 12)}
                        </text>
                      ))}
                    </g>
                    <g aria-hidden="true">
                      {valueTicks.map((t, i) => (
                        <text
                          key={i}
                          x={t.pos}
                          y={innerH + 16}
                          textAnchor="middle"
                          fontSize={11}
                          fill="var(--muted-foreground)"
                          style={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatAxisTick(t.value, effectiveFormat)}
                        </text>
                      ))}
                    </g>
                  </>
                ) : (
                  <>
                    <ChartAxisY ticks={valueTicks} format={effectiveFormat} />
                    <ChartAxisX ticks={catTicks} y={innerH} maxLabelChars={labelRoom} />
                  </>
                )}
              </g>
            </svg>

            <ChartTooltip
              open={activeIndex != null && activeVals != null}
              x={horizontal ? width * 0.52 : margin.left + activeCenter}
              y={horizontal && activeIndex != null ? Math.min(h - 76, Math.max(8, margin.top + activeCenter - 20)) : 10}
              containerWidth={width}
              title={activeLabel}
              entries={series.map((s, si) => ({
                key: s.key,
                label: s.label,
                value: formatChartValue(activeVals?.[si] ?? 0, effectiveFormat),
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
