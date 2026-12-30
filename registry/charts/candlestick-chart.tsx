"use client";

import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartAxisX, ChartAxisY, ChartFrame, ChartGrid, ChartTooltip } from "@/lib/chart-frame";
import { buildBandScale, buildLinearYScale, computeNumericDomain, findNearestIndex, getSmartLinearTicks } from "@/lib/chart-scales";
import { estimateYAxisWidth, formatChartValue, thinTickIndices, type ChartFormat } from "@/lib/chart-utils";

export type CandlePoint = {
  period: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
};

export type CandlestickChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly CandlePoint[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  loading?: boolean;
  emptyMessage?: string;
};

/** OHLC price candlestick chart with crosshair inspection and tabular candle readout. */
export function CandlestickChart({
  data,
  format = "currency",
  height = 224,
  label = "Candlestick chart",
  loading = false,
  emptyMessage,
  className,
  ...props
}: CandlestickChartProps) {
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: data.length });
  const domain = computeNumericDomain(
    data.flatMap((d) => [d.low, d.high]),
    { zeroBaseline: false, padding: 0.1 },
  );

  const labels = data.map((d) => d.period);
  const active = activeIndex != null ? data[activeIndex] : undefined;
  const announcement = active
    ? `${active.period}: open ${formatChartValue(active.open, format)}, high ${formatChartValue(active.high, format)}, low ${formatChartValue(active.low, format)}, close ${formatChartValue(active.close, format)}`
    : "";

  const summary =
    data.length > 0
      ? `${label}. ${data.length} sessions from ${data[0]!.period} to ${data[data.length - 1]!.period}, latest close ${formatChartValue(data[data.length - 1]!.close, format)}.`
      : `${label}. No price data available.`;

  return (
    <ChartFrame
      data-slot="candlestick-chart"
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
        const margin = { top: 10, right: 12, bottom: 26, left: marginLeft };
        const innerW = Math.max(20, width - margin.left - margin.right);
        const innerH = Math.max(20, h - margin.top - margin.bottom);

        const xBand = buildBandScale(labels, innerW, 0.36, 0.16);
        const band = xBand.bandwidth();
        const candleW = Math.max(3, Math.min(14, band));
        const yScale = buildLinearYScale(domain, innerH, 4);
        const yTicks = getSmartLinearTicks(yScale, 4).map((v) => ({ value: v, pos: yScale(v) }));

        const maxXTicks = Math.max(2, Math.floor(innerW / 58));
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
                setActiveIndex(findNearestIndex(e.clientX - rect.left - margin.left, innerW, data.length));
              }}
              onPointerLeave={() => setActiveIndex(null)}
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <g transform={`translate(${margin.left},${margin.top})`}>
                <ChartGrid width={innerW} height={innerH} yTicks={yTicks} />

                {activeIndex != null ? (
                  <g pointerEvents="none" aria-hidden="true">
                    <line x1={activeCenter} x2={activeCenter} y1={0} y2={innerH} stroke="var(--input)" strokeDasharray="2 3" />
                    {active ? (
                      <line
                        x1={0}
                        x2={innerW}
                        y1={yScale(active.close)}
                        y2={yScale(active.close)}
                        stroke="var(--input)"
                        strokeDasharray="2 3"
                      />
                    ) : null}
                  </g>
                ) : null}

                {data.map((d, i) => {
                  const cx = (xBand(d.period) ?? 0) + band / 2;
                  const bull = d.close >= d.open;
                  const color = bull ? "var(--success)" : "var(--destructive)";
                  const yHigh = yScale(d.high);
                  const yLow = yScale(d.low);
                  const yOpen = yScale(d.open);
                  const yClose = yScale(d.close);
                  const bodyY = Math.min(yOpen, yClose);
                  const bodyH = Math.max(1.8, Math.abs(yClose - yOpen));
                  const dimmed = activeIndex != null && activeIndex !== i;

                  return (
                    <g key={d.period} style={{ opacity: dimmed ? 0.45 : 1, transition: "opacity 120ms ease" }}>
                      <line x1={cx} x2={cx} y1={yHigh} y2={yLow} stroke={color} strokeWidth={1.35} strokeLinecap="round" />
                      <rect
                        x={cx - candleW / 2}
                        y={bodyY}
                        width={candleW}
                        height={bodyH}
                        rx={Math.min(2, candleW / 3)}
                        fill={bull ? color : color}
                        fillOpacity={bull ? 0.9 : 0.85}
                      />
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
              title={active?.period ?? ""}
              entries={
                active
                  ? [
                      { key: "o", label: "Open", value: formatChartValue(active.open, format), color: "var(--muted-foreground)" },
                      { key: "h", label: "High", value: formatChartValue(active.high, format), color: "var(--success)" },
                      { key: "l", label: "Low", value: formatChartValue(active.low, format), color: "var(--destructive)" },
                      {
                        key: "c",
                        label: "Close",
                        value: formatChartValue(active.close, format),
                        color: active.close >= active.open ? "var(--success)" : "var(--destructive)",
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
