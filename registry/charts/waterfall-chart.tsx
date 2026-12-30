"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartAxisX, ChartAxisY, ChartFrame, ChartGrid, ChartLegend, ChartTooltip } from "@/lib/chart-frame";
import { buildBandScale, buildLinearYScale, computeNumericDomain, findNearestIndex, getSmartLinearTicks } from "@/lib/chart-scales";
import { estimateYAxisWidth, formatChartValue, thinTickIndices, type ChartFormat } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type WaterfallStep = {
  id: string;
  label: string;
  value: number;
  /** Marks a subtotal or final total bar anchored at zero. */
  total?: boolean;
};

export type WaterfallChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly WaterfallStep[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  showConnectors?: boolean;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

type ComputedStep = WaterfallStep & {
  start: number;
  end: number;
  kind: "positive" | "negative" | "total";
  color: string;
};

export function WaterfallChart({
  data,
  format = "currency",
  height = 220,
  label = "Waterfall chart",
  showConnectors = true,
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: WaterfallChartProps) {
  const reduced = useReducedMotion();
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: data.length });

  let running = 0;
  const steps: ComputedStep[] = data.map((step, i) => {
    const isTotal = Boolean(step.total) || i === 0;
    const val = Number.isFinite(step.value) ? step.value : 0;
    if (isTotal) {
      const end = step.total ? running : val;
      running = end;
      return { ...step, value: end, start: 0, end, kind: "total", color: "var(--chart-1)" };
    }
    const start = running;
    running += val;
    return {
      ...step,
      start,
      end: running,
      kind: val >= 0 ? "positive" : "negative",
      color: val >= 0 ? "var(--chart-2)" : "var(--chart-4)",
    };
  });

  const domain = computeNumericDomain(steps.flatMap((s) => [s.start, s.end]), { zeroBaseline: true, padding: 0.1 });
  const labels = steps.map((s) => s.label);
  const activeStep = activeIndex != null ? steps[activeIndex] : undefined;

  const announcement = activeStep
    ? `${activeStep.label}: ${activeStep.kind === "total" ? "total" : activeStep.value >= 0 ? "increase" : "decrease"} ${formatChartValue(activeStep.value, format)}, running total ${formatChartValue(activeStep.end, format)}`
    : "";

  const summary =
    steps.length > 0
      ? `${label}. Starts at ${formatChartValue(steps[0]!.end, format)} and ends at ${formatChartValue(steps[steps.length - 1]!.end, format)}.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="waterfall-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={steps.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showLegend ? (
          <ChartLegend
            series={[
              { key: "pos", label: "Increase", color: "var(--chart-2)" },
              { key: "neg", label: "Decrease", color: "var(--chart-4)" },
              { key: "tot", label: "Total", color: "var(--chart-1)" },
            ]}
          />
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
        const yScale = buildLinearYScale(domain, innerH, 4);
        const yTicks = getSmartLinearTicks(yScale, 4).map((value) => ({ value, pos: yScale(value) }));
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
                setActiveIndex(findNearestIndex(e.clientX - rect.left - margin.left, innerW, steps.length));
              }}
              onPointerLeave={() => setActiveIndex(null)}
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <g transform={`translate(${margin.left},${margin.top})`}>
                <ChartGrid width={innerW} height={innerH} yTicks={yTicks} />

                {activeIndex != null ? (
                  <rect
                    x={(xBand(labels[activeIndex]!) ?? 0) - 3}
                    y={0}
                    width={band + 6}
                    height={innerH}
                    rx={6}
                    fill="var(--accent)"
                  />
                ) : null}

                {showConnectors
                  ? steps.slice(0, -1).map((step, i) => {
                      const x1 = (xBand(step.label) ?? 0) + band;
                      const x2 = xBand(steps[i + 1]!.label) ?? 0;
                      const cy = yScale(step.end);
                      return (
                        <line
                          key={`conn-${step.id}`}
                          x1={x1}
                          x2={x2}
                          y1={cy}
                          y2={cy}
                          stroke="var(--input)"
                          strokeWidth={1}
                          strokeDasharray="2 2"
                        />
                      );
                    })
                  : null}

                {steps.map((step, i) => {
                  const x = xBand(step.label) ?? 0;
                  const yTop = Math.min(yScale(step.start), yScale(step.end));
                  const barH = Math.max(2, Math.abs(yScale(step.end) - yScale(step.start)));
                  return (
                    <motion.rect
                      key={step.id}
                      x={x}
                      y={yTop}
                      width={band}
                      height={barH}
                      rx={Math.min(4, band / 2, barH / 2)}
                      fill={step.color}
                      initial={reduced ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={reduced ? instant : { ...motionPresets.settle, delay: i * 0.04 }}
                    />
                  );
                })}

                <ChartAxisY ticks={yTicks} format={format} />
                <ChartAxisX ticks={xTicks} y={innerH} maxLabelChars={innerW < 280 ? 5 : 9} />
              </g>
            </svg>

            <ChartTooltip
              open={activeStep != null}
              x={margin.left + activeCenter}
              containerWidth={width}
              title={activeStep?.label ?? ""}
              entries={
                activeStep
                  ? [
                      {
                        key: "delta",
                        label: activeStep.kind === "total" ? "Total" : "Change",
                        value: `${activeStep.kind === "positive" ? "+" : ""}${formatChartValue(activeStep.value, format)}`,
                        color: activeStep.color,
                      },
                      ...(activeStep.kind !== "total"
                        ? [
                            {
                              key: "running",
                              label: "Balance",
                              value: formatChartValue(activeStep.end, format),
                              color: "var(--chart-1)",
                            },
                          ]
                        : []),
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
