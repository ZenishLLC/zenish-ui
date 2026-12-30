"use client";

import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartLegend, ChartTooltip } from "@/lib/chart-frame";
import { buildLinearXScale, findNearestIndex, getSmartLinearTicks } from "@/lib/chart-scales";
import { formatAxisTick, formatChartValue, mixColor, thinTickIndices, type ChartFormat } from "@/lib/chart-utils";

export type VolumeBucket = {
  price: number;
  buy: number;
  sell: number;
};

export type VolumeProfileProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly VolumeBucket[];
  priceFormat?: ChartFormat;
  volumeFormat?: ChartFormat;
  height?: number;
  label?: string;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

/** Price-bucketed horizontal volume histogram highlighting Point of Control (POC). */
export function VolumeProfile({
  data,
  priceFormat = "currency",
  volumeFormat = "compact",
  height = 216,
  label = "Volume profile",
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: VolumeProfileProps) {
  // Display highest price at top like an order ladder.
  const buckets = [...data].sort((a, b) => b.price - a.price);
  const totals = buckets.map((b) => Math.max(0, b.buy) + Math.max(0, b.sell));
  const maxVol = Math.max(1, ...totals);
  const pocIdx = totals.length > 0 ? totals.indexOf(Math.max(...totals)) : -1;

  // Value Area: buckets surrounding POC accounting for ~70% of volume.
  const totalVol = totals.reduce((a, b) => a + b, 0);
  const vaIndices = new Set<number>();
  if (pocIdx >= 0 && totalVol > 0) {
    vaIndices.add(pocIdx);
    let acc = totals[pocIdx]!;
    let lo = pocIdx - 1;
    let hi = pocIdx + 1;
    while (acc < totalVol * 0.7 && (lo >= 0 || hi < totals.length)) {
      const loVal = lo >= 0 ? totals[lo]! : -1;
      const hiVal = hi < totals.length ? totals[hi]! : -1;
      if (loVal >= hiVal && lo >= 0) {
        vaIndices.add(lo);
        acc += loVal;
        lo -= 1;
      } else if (hi < totals.length) {
        vaIndices.add(hi);
        acc += hiVal;
        hi += 1;
      }
    }
  }

  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: buckets.length });
  const active = activeIndex != null ? buckets[activeIndex] : undefined;
  const pocBucket = pocIdx >= 0 ? buckets[pocIdx] : undefined;

  const announcement = active
    ? `Price ${formatChartValue(active.price, priceFormat)}: buy ${formatChartValue(active.buy, volumeFormat)}, sell ${formatChartValue(active.sell, volumeFormat)}`
    : "";

  const summary =
    pocBucket != null
      ? `${label}. ${buckets.length} price levels. Point of control at ${formatChartValue(pocBucket.price, priceFormat)}.`
      : `${label}. No volume data available.`;

  return (
    <ChartFrame
      data-slot="volume-profile"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={buckets.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showLegend ? (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <ChartLegend
              series={[
                { key: "buy", label: "Buy vol", color: "var(--chart-1)" },
                { key: "sell", label: "Sell vol", color: "var(--chart-4)" },
              ]}
            />
            {pocBucket ? (
              <span className="text-[11px] font-medium text-foreground tabular-nums">
                POC {formatChartValue(pocBucket.price, priceFormat)}
              </span>
            ) : null}
          </div>
        ) : undefined
      }
      {...props}
    >
      {({ width, height: h }) => {
        const margin = { top: 8, right: 12, bottom: 24, left: 54 };
        const innerW = Math.max(40, width - margin.left - margin.right);
        const innerH = Math.max(40, h - margin.top - margin.bottom);

        const xScale = buildLinearXScale([0, maxVol * 1.08], innerW, 4);
        const xTicks = getSmartLinearTicks(xScale, Math.max(3, Math.floor(innerW / 70)));
        const gap = 3;
        const rowH = Math.max(4, (innerH - gap * Math.max(0, buckets.length - 1)) / Math.max(1, buckets.length));

        const visiblePriceIdx = new Set(thinTickIndices(buckets.length, Math.max(3, Math.floor(innerH / 32))));
        const activeY = activeIndex != null ? margin.top + activeIndex * (rowH + gap) : 10;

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
                setActiveIndex(findNearestIndex(e.clientY - rect.top - margin.top, innerH, buckets.length));
              }}
              onPointerLeave={() => setActiveIndex(null)}
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <g transform={`translate(${margin.left},${margin.top})`}>
                {xTicks.map((t, i) => (
                  <g key={i} aria-hidden="true">
                    <line x1={xScale(t)} x2={xScale(t)} y1={0} y2={innerH} stroke="var(--border)" strokeWidth={1} />
                    <text
                      x={xScale(t)}
                      y={innerH + 15}
                      textAnchor="middle"
                      fontSize={11}
                      fill="var(--muted-foreground)"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {formatAxisTick(t, volumeFormat)}
                    </text>
                  </g>
                ))}

                {buckets.map((bucket, i) => {
                  const y = i * (rowH + gap);
                  const buyW = xScale(Math.max(0, bucket.buy));
                  const sellW = xScale(Math.max(0, bucket.sell));
                  const isPoc = i === pocIdx;
                  const inVa = vaIndices.has(i);
                  const isActive = activeIndex === i;

                  return (
                    <g key={bucket.price}>
                      {isActive ? <rect x={-2} y={y - 1} width={innerW + 4} height={rowH + 2} rx={3} fill="var(--accent)" /> : null}
                      {buyW > 0.5 ? (
                        <rect
                          x={0}
                          y={y}
                          width={buyW}
                          height={rowH}
                          rx={Math.min(3, rowH / 2)}
                          fill={inVa ? "var(--chart-1)" : mixColor("var(--chart-1)", 45)}
                        />
                      ) : null}
                      {sellW > 0.5 ? (
                        <rect
                          x={buyW + 1}
                          y={y}
                          width={Math.max(1, sellW - 1)}
                          height={rowH}
                          rx={Math.min(3, rowH / 2)}
                          fill={inVa ? "var(--chart-4)" : mixColor("var(--chart-4)", 45)}
                        />
                      ) : null}
                      {isPoc ? (
                        <line x1={0} x2={innerW} y1={y + rowH / 2} y2={y + rowH / 2} stroke="var(--foreground)" strokeWidth={1} strokeDasharray="3 3" opacity={0.55} />
                      ) : null}

                      {visiblePriceIdx.has(i) || isPoc ? (
                        <text
                          x={-8}
                          y={y + rowH / 2}
                          dy="0.34em"
                          textAnchor="end"
                          fontSize={11}
                          fontWeight={isPoc ? 600 : 400}
                          fill={isPoc ? "var(--foreground)" : "var(--muted-foreground)"}
                          style={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatAxisTick(bucket.price, priceFormat)}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
              </g>
            </svg>

            <ChartTooltip
              open={active != null}
              x={width * 0.55}
              y={Math.min(h - 82, Math.max(6, activeY))}
              containerWidth={width}
              title={active ? formatChartValue(active.price, priceFormat) : ""}
              entries={
                active
                  ? [
                      { key: "buy", label: "Buy", value: formatChartValue(active.buy, volumeFormat), color: "var(--chart-1)" },
                      { key: "sell", label: "Sell", value: formatChartValue(active.sell, volumeFormat), color: "var(--chart-4)" },
                    ]
                  : []
              }
              footer={activeIndex === pocIdx ? "Point of control" : undefined}
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
