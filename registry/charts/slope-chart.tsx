"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartTooltip } from "@/lib/chart-frame";
import { buildLinearYScale, computeNumericDomain } from "@/lib/chart-scales";
import { formatChartValue, getSeriesColor, truncateLabel, type ChartFormat } from "@/lib/chart-utils";
import { instant } from "@/lib/motion";

export type SlopeItem = {
  id: string;
  label: string;
  start: number;
  end: number;
  color?: string;
};

export type SlopeChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly SlopeItem[];
  startLabel: string;
  endLabel: string;
  format?: ChartFormat;
  height?: number;
  label?: string;
  loading?: boolean;
  emptyMessage?: string;
};

/** Relaxes vertical label positions so neighboring slope labels never collide. */
function relaxPositions(ys: number[], minGap: number, minY: number, maxY: number): number[] {
  const indexed = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  for (let pass = 0; pass < 6; pass++) {
    for (let k = 1; k < indexed.length; k++) {
      const diff = indexed[k]!.y - indexed[k - 1]!.y;
      if (diff < minGap) {
        const push = (minGap - diff) / 2;
        indexed[k - 1]!.y -= push;
        indexed[k]!.y += push;
      }
    }
    for (const item of indexed) {
      item.y = Math.max(minY, Math.min(maxY, item.y));
    }
  }
  const out = Array.from({ length: ys.length }, () => 0);
  for (const item of indexed) out[item.i] = item.y;
  return out;
}

export function SlopeChart({
  data,
  startLabel,
  endLabel,
  format = "number",
  height = 220,
  label = "Slope chart",
  loading = false,
  emptyMessage,
  className,
  ...props
}: SlopeChartProps) {
  const reduced = useReducedMotion();
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: data.length });
  const domain = computeNumericDomain(
    data.flatMap((d) => [d.start, d.end]),
    { zeroBaseline: false, padding: 0.14 },
  );

  const active = activeIndex != null ? data[activeIndex] : undefined;
  const delta = active ? active.end - active.start : 0;
  const announcement = active
    ? `${active.label}: ${startLabel} ${formatChartValue(active.start, format)}, ${endLabel} ${formatChartValue(active.end, format)}`
    : "";

  const summary =
    data.length > 0
      ? `${label}. Comparing ${data.length} items from ${startLabel} to ${endLabel}.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="slope-chart"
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
        const sideW = Math.min(112, Math.max(76, width * 0.3));
        const margin = { top: 24, right: sideW, bottom: 14, left: sideW };
        const innerW = Math.max(48, width - margin.left - margin.right);
        const innerH = Math.max(40, h - margin.top - margin.bottom);

        const yScale = buildLinearYScale(domain, innerH, 4);
        const startLabelY = relaxPositions(
          data.map((d) => yScale(d.start)),
          16,
          6,
          innerH - 6,
        );
        const endLabelY = relaxPositions(
          data.map((d) => yScale(d.end)),
          16,
          6,
          innerH - 6,
        );
        const maxChars = width < 320 ? 7 : 10;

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
              onPointerLeave={() => setActiveIndex(null)}
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <g transform={`translate(${margin.left},${margin.top})`}>
                <line x1={0} x2={0} y1={0} y2={innerH} stroke="var(--border)" strokeWidth={1} />
                <line x1={innerW} x2={innerW} y1={0} y2={innerH} stroke="var(--border)" strokeWidth={1} />

                <text x={0} y={-10} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--muted-foreground)">
                  {startLabel}
                </text>
                <text x={innerW} y={-10} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--muted-foreground)">
                  {endLabel}
                </text>

                {data.map((item, i) => {
                  const color = getSeriesColor(i, item.color);
                  const y1 = yScale(item.start);
                  const y2 = yScale(item.end);
                  const isActive = activeIndex === i;
                  const dimmed = activeIndex != null && !isActive;

                  return (
                    <g
                      key={item.id}
                      onPointerEnter={() => setActiveIndex(i)}
                      style={{ opacity: dimmed ? 0.22 : 1, transition: "opacity 150ms ease", cursor: "pointer" }}
                    >
                      <motion.line
                        x1={0}
                        y1={y1}
                        x2={innerW}
                        y2={y2}
                        stroke={color}
                        strokeWidth={isActive ? 2.5 : 1.75}
                        strokeLinecap="round"
                        initial={reduced ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={reduced ? instant : { duration: 0.35, delay: i * 0.04 }}
                      />
                      <circle cx={0} cy={y1} r={isActive ? 4 : 3} fill={color} stroke="var(--card)" strokeWidth={1.5} />
                      <circle cx={innerW} cy={y2} r={isActive ? 4 : 3} fill={color} stroke="var(--card)" strokeWidth={1.5} />

                      <text
                        x={-10}
                        y={startLabelY[i]!}
                        dy="0.34em"
                        textAnchor="end"
                        fontSize={11}
                        fontWeight={isActive ? 600 : 400}
                        fill={isActive ? "var(--foreground)" : "var(--muted-foreground)"}
                        style={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {`${truncateLabel(item.label, maxChars)} ${formatChartValue(item.start, format)}`}
                      </text>
                      <text
                        x={innerW + 10}
                        y={endLabelY[i]!}
                        dy="0.34em"
                        textAnchor="start"
                        fontSize={11}
                        fontWeight={isActive ? 600 : 500}
                        fill="var(--foreground)"
                        style={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {formatChartValue(item.end, format)}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>

            <ChartTooltip
              open={active != null}
              x={width / 2}
              y={10}
              containerWidth={width}
              title={active?.label ?? ""}
              entries={
                active
                  ? [
                      {
                        key: "start",
                        label: startLabel,
                        value: formatChartValue(active.start, format),
                        color: getSeriesColor(activeIndex ?? 0, active.color),
                      },
                      {
                        key: "end",
                        label: endLabel,
                        value: formatChartValue(active.end, format),
                        color: getSeriesColor(activeIndex ?? 0, active.color),
                      },
                      {
                        key: "delta",
                        label: "Change",
                        value: `${delta >= 0 ? "+" : ""}${formatChartValue(delta, format)}`,
                        color: delta >= 0 ? "var(--success)" : "var(--destructive)",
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
