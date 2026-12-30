"use client";

import { arc as d3Arc } from "d3-shape";
import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartKey } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, mixColor, type ChartFormat } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type ActivityRingItem = {
  key: string;
  label: string;
  value: number;
  goal: number;
  unit?: string;
  color?: string;
};

export type ActivityRingsProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly ActivityRingItem[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  loading?: boolean;
  emptyMessage?: string;
};

/** Concentric full-circle goal rings paired with a tabular progress readout. */
export function ActivityRings({
  data,
  format = "number",
  height = 188,
  label = "Activity rings",
  loading = false,
  emptyMessage,
  className,
  ...props
}: ActivityRingsProps) {
  const reduced = useReducedMotion();
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: data.length });
  const active = activeIndex != null ? data[activeIndex] : undefined;

  const announcement = active
    ? `${active.label}: ${formatChartValue(active.value, format)} of ${formatChartValue(active.goal, format)} (${Math.round((active.value / Math.max(1, active.goal)) * 100)}%)`
    : "";

  const summary =
    data.length > 0
      ? `${label}. ${data.map((d) => `${d.label} ${Math.round((d.value / Math.max(1, d.goal)) * 100)}%`).join(", ")}.`
      : `${label}. No goals configured.`;

  return (
    <ChartFrame
      data-slot="activity-rings"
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
        const compact = width < 300;
        const ringSize = Math.min(h - 4, compact ? 124 : 164);
        const outerMax = ringSize / 2 - 4;
        const gap = 4;
        const ringW = Math.max(7, Math.min(10, (outerMax * 0.62 - gap * Math.max(0, data.length - 1)) / Math.max(1, data.length)));

        return (
          <div
            tabIndex={0}
            role="group"
            aria-label={label}
            onKeyDown={onKeyDown}
            onFocus={onFocus}
            onBlur={onBlur}
            onPointerLeave={() => setActiveIndex(null)}
            className="flex h-full w-full items-center justify-center gap-[8%] rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <svg width={ringSize} height={ringSize} aria-hidden="true" className="shrink-0 overflow-visible">
              <g transform={`translate(${ringSize / 2},${ringSize / 2})`}>
                {data.map((item, i) => {
                  const rOuter = outerMax - i * (ringW + gap);
                  const rInner = Math.max(8, rOuter - ringW);
                  const ratio = item.goal > 0 ? Math.max(0, item.value / item.goal) : 0;
                  const clamped = Math.min(1, ratio);
                  const color = getSeriesColor(i, item.color);
                  const dimmed = activeIndex != null && activeIndex !== i;

                  const trackD =
                    d3Arc()({
                      innerRadius: rInner,
                      outerRadius: rOuter,
                      startAngle: 0,
                      endAngle: Math.PI * 2,
                    }) ?? "";

                  const fillD =
                    clamped > 0.002
                      ? d3Arc().cornerRadius(ringW / 2)({
                          innerRadius: rInner,
                          outerRadius: rOuter,
                          startAngle: 0,
                          endAngle: Math.PI * 2 * Math.min(0.999, clamped),
                        }) ?? ""
                      : "";

                  const endAngle = Math.PI * 2 * Math.min(0.999, clamped);
                  const midR = (rInner + rOuter) / 2;
                  const tipX = Math.sin(endAngle) * midR;
                  const tipY = -Math.cos(endAngle) * midR;

                  return (
                    <g
                      key={item.key}
                      onPointerEnter={() => setActiveIndex(i)}
                      style={{ opacity: dimmed ? 0.28 : 1, transition: "opacity 150ms ease", cursor: "pointer" }}
                    >
                      <path d={trackD} fill={mixColor(color, 14, "var(--tray)")} />
                      {fillD ? (
                        <motion.path
                          d={fillD}
                          fill={color}
                          initial={reduced ? false : { opacity: 0, scale: 0.92 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={reduced ? instant : { ...motionPresets.settle, delay: i * 0.06 }}
                        />
                      ) : null}
                      {ratio >= 1 ? (
                        <circle cx={tipX} cy={tipY} r={ringW * 0.24} fill="var(--card)" />
                      ) : null}
                    </g>
                  );
                })}
              </g>
            </svg>

            <ChartKey
              activeKey={activeIndex != null ? data[activeIndex]?.key : null}
              onActive={setActiveIndex}
              rows={data.map((item, i) => ({
                key: item.key,
                label: item.label,
                color: getSeriesColor(i, item.color),
                value: `${formatChartValue(item.value, format)} of ${formatChartValue(item.goal, format)}${item.unit ? ` ${item.unit}` : ""}`,
              }))}
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
