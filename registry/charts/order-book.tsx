"use client";

import { scaleLinear } from "d3-scale";
import { area as d3Area, curveStepAfter, line as d3Line } from "d3-shape";
import { useId, type ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartAxisY, ChartFrame, ChartGrid, ChartLegend, ChartTooltip } from "@/lib/chart-frame";
import { buildLinearYScale, computeNumericDomain, findNearestIndex, getSmartLinearTicks } from "@/lib/chart-scales";
import { estimateYAxisWidth, formatAxisTick, formatChartValue, type ChartFormat } from "@/lib/chart-utils";

export type OrderLevel = {
  price: number;
  size: number;
};

export type OrderBookProps = Omit<ComponentProps<"figure">, "children"> & {
  bids: readonly OrderLevel[];
  asks: readonly OrderLevel[];
  priceFormat?: ChartFormat;
  sizeFormat?: ChartFormat;
  height?: number;
  label?: string;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

type DepthPoint = {
  price: number;
  depth: number;
  side: "bid" | "ask";
};

/** Cumulative bid/ask market depth step chart with mid-price spread marker. */
export function OrderBook({
  bids,
  asks,
  priceFormat = "currency",
  sizeFormat = "compact",
  height = 216,
  label = "Order book depth",
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: OrderBookProps) {
  const uid = useId().replace(/:/g, "");

  // Accumulate bids from best (highest) down, then reverse to ascending price order.
  const bidDesc = [...bids].sort((a, b) => b.price - a.price);
  let bidAcc = 0;
  const bidPts: DepthPoint[] = bidDesc
    .map((lvl) => {
      bidAcc += Math.max(0, lvl.size);
      return { price: lvl.price, depth: bidAcc, side: "bid" as const };
    })
    .reverse();

  // Accumulate asks from best (lowest) up.
  const askAsc = [...asks].sort((a, b) => a.price - b.price);
  let askAcc = 0;
  const askPts: DepthPoint[] = askAsc.map((lvl) => {
    askAcc += Math.max(0, lvl.size);
    return { price: lvl.price, depth: askAcc, side: "ask" as const };
  });

  const combined = [...bidPts, ...askPts];
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: combined.length });

  const bestBid = bidDesc[0]?.price;
  const bestAsk = askAsc[0]?.price;
  const midPrice = bestBid != null && bestAsk != null ? (bestBid + bestAsk) / 2 : null;
  const spread = bestBid != null && bestAsk != null ? bestAsk - bestBid : null;

  const prices = combined.map((p) => p.price);
  const priceDomain: [number, number] =
    prices.length > 0 ? [Math.min(...prices), Math.max(...prices)] : [0, 1];
  const depthDomain = computeNumericDomain(combined.map((p) => p.depth), { zeroBaseline: true, padding: 0.1 });

  const active = activeIndex != null ? combined[activeIndex] : undefined;
  const announcement = active
    ? `${active.side === "bid" ? "Bid" : "Ask"} at ${formatChartValue(active.price, priceFormat)}: cumulative depth ${formatChartValue(active.depth, sizeFormat)}`
    : "";

  const summary =
    combined.length > 0
      ? `${label}. ${bidPts.length} bid levels and ${askPts.length} ask levels.${
          midPrice != null ? ` Mid price ${formatChartValue(midPrice, priceFormat)}.` : ""
        }`
      : `${label}. Order book is empty.`;

  return (
    <ChartFrame
      data-slot="order-book"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={combined.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showLegend ? (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <ChartLegend
              series={[
                { key: "bid", label: "Bids", color: "var(--success)" },
                { key: "ask", label: "Asks", color: "var(--destructive)" },
              ]}
            />
            {spread != null ? (
              <span className="text-[11px] text-muted-foreground tabular-nums">
                Spread {formatChartValue(spread, priceFormat)}
              </span>
            ) : null}
          </div>
        ) : undefined
      }
      {...props}
    >
      {({ width, height: h }) => {
        const provisionalY = buildLinearYScale(depthDomain, Math.max(40, h - 36), 4);
        const marginLeft = estimateYAxisWidth(getSmartLinearTicks(provisionalY, 4), sizeFormat);
        const margin = { top: 10, right: 12, bottom: 26, left: marginLeft };
        const innerW = Math.max(20, width - margin.left - margin.right);
        const innerH = Math.max(20, h - margin.top - margin.bottom);

        const xScale = scaleLinear().domain(priceDomain).range([0, innerW]);
        const yScale = buildLinearYScale(depthDomain, innerH, 4);
        const xTicks = getSmartLinearTicks(xScale, Math.max(3, Math.floor(innerW / 74)));
        const yTicks = getSmartLinearTicks(yScale, 4).map((v) => ({ value: v, pos: yScale(v) }));

        const areaFor = (pts: readonly DepthPoint[]) =>
          pts.length > 1
            ? d3Area<DepthPoint>()
                .x((p) => xScale(p.price))
                .y0(innerH)
                .y1((p) => yScale(p.depth))
                .curve(curveStepAfter)([...pts]) ?? ""
            : "";
        const lineFor = (pts: readonly DepthPoint[]) =>
          pts.length > 1
            ? d3Line<DepthPoint>()
                .x((p) => xScale(p.price))
                .y((p) => yScale(p.depth))
                .curve(curveStepAfter)([...pts]) ?? ""
            : "";

        const activeX = active ? xScale(active.price) : 0;
        const activeY = active ? yScale(active.depth) : 0;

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
                setActiveIndex(findNearestIndex(e.clientX - rect.left - margin.left, innerW, combined.length));
              }}
              onPointerLeave={() => setActiveIndex(null)}
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <defs>
                <linearGradient id={`${uid}-bid`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--success)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="var(--success)" stopOpacity={0.03} />
                </linearGradient>
                <linearGradient id={`${uid}-ask`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--destructive)" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="var(--destructive)" stopOpacity={0.03} />
                </linearGradient>
              </defs>

              <g transform={`translate(${margin.left},${margin.top})`}>
                <ChartGrid width={innerW} height={innerH} yTicks={yTicks} />

                {midPrice != null ? (
                  <line
                    x1={xScale(midPrice)}
                    x2={xScale(midPrice)}
                    y1={0}
                    y2={innerH}
                    stroke="var(--input)"
                    strokeDasharray="3 3"
                  />
                ) : null}

                <path d={areaFor(bidPts)} fill={`url(#${uid}-bid)`} />
                <path d={lineFor(bidPts)} fill="none" stroke="var(--success)" strokeWidth={1.8} />

                <path d={areaFor(askPts)} fill={`url(#${uid}-ask)`} />
                <path d={lineFor(askPts)} fill="none" stroke="var(--destructive)" strokeWidth={1.8} />

                {active ? (
                  <g pointerEvents="none" aria-hidden="true">
                    <line x1={activeX} x2={activeX} y1={0} y2={innerH} stroke="var(--input)" strokeDasharray="2 2" />
                    <circle
                      cx={activeX}
                      cy={activeY}
                      r={4}
                      fill={active.side === "bid" ? "var(--success)" : "var(--destructive)"}
                      stroke="var(--card)"
                      strokeWidth={2}
                    />
                  </g>
                ) : null}

                <ChartAxisY ticks={yTicks} format={sizeFormat} />
                <g aria-hidden="true">
                  {xTicks.map((t, i) => (
                    <text
                      key={i}
                      x={xScale(t)}
                      y={innerH + 16}
                      textAnchor="middle"
                      fontSize={11}
                      fill="var(--muted-foreground)"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {formatAxisTick(t, priceFormat)}
                    </text>
                  ))}
                </g>
              </g>
            </svg>

            <ChartTooltip
              open={active != null}
              x={margin.left + activeX}
              containerWidth={width}
              title={active ? formatChartValue(active.price, priceFormat) : ""}
              entries={
                active
                  ? [
                      {
                        key: "side",
                        label: active.side === "bid" ? "Bid depth" : "Ask depth",
                        value: formatChartValue(active.depth, sizeFormat),
                        color: active.side === "bid" ? "var(--success)" : "var(--destructive)",
                      },
                    ]
                  : []
              }
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
