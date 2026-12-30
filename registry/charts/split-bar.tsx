"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, type ChartFormat } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type SplitBarSegment = {
  key: string;
  label: string;
  value: number;
  color?: string;
};

export type SplitBarProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly SplitBarSegment[];
  format?: ChartFormat;
  height?: number;
  barHeight?: number;
  label?: string;
  showBreakdown?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

/** Proportional segmented horizontal bar with an aligned breakdown table. */
export function SplitBar({
  data,
  format = "compact",
  height = 148,
  barHeight = 10,
  label = "Split bar",
  showBreakdown = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: SplitBarProps) {
  const reduced = useReducedMotion();
  const positive = data.filter((d) => Number.isFinite(d.value) && d.value > 0);
  const total = positive.reduce((s, d) => s + d.value, 0);
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: positive.length });

  const activeSeg = activeIndex != null ? positive[activeIndex] : undefined;
  const announcement = activeSeg
    ? `${activeSeg.label}: ${formatChartValue(activeSeg.value, format)} (${total > 0 ? ((activeSeg.value / total) * 100).toFixed(1) : "0"}%)`
    : "";

  const summary =
    positive.length > 0
      ? `${label}. Total ${formatChartValue(total, format)}. ${positive
          .map((d) => `${d.label} ${Math.round((d.value / total) * 100)}%`)
          .join(", ")}.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="split-bar"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={positive.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      {...props}
    >
      {() => (
        <div
          tabIndex={0}
          role="group"
          aria-label={label}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          onPointerLeave={() => setActiveIndex(null)}
          className="flex h-full w-full flex-col justify-center gap-2.5 rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <div className="flex w-full gap-0.5" style={{ height: barHeight }}>
            {positive.map((seg, i) => {
              const pct = total > 0 ? (seg.value / total) * 100 : 0;
              const color = getSeriesColor(i, seg.color);
              const isDimmed = activeIndex != null && activeIndex !== i;
              return (
                <motion.div
                  key={seg.key}
                  onPointerEnter={() => setActiveIndex(i)}
                  className="h-full min-w-1.5 cursor-pointer rounded-[2px] transition-opacity duration-150 first:rounded-s-[4px] last:rounded-e-[4px]"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: color,
                    opacity: isDimmed ? 0.28 : 1,
                    transformOrigin: "left center",
                  }}
                  initial={reduced ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={reduced ? instant : { ...motionPresets.settle, delay: i * 0.04 }}
                />
              );
            })}
          </div>

          {showBreakdown ? (
            <div className="flex flex-col divide-y divide-border">
              {positive.map((seg, i) => {
                const pct = total > 0 ? (seg.value / total) * 100 : 0;
                const color = getSeriesColor(i, seg.color);
                const isActive = activeIndex === i;
                const isDimmed = activeIndex != null && !isActive;
                return (
                  <div
                    key={seg.key}
                    onPointerEnter={() => setActiveIndex(i)}
                    className={cn(
                      "flex items-center justify-between gap-3 py-2 text-[13px] transition-opacity duration-150",
                      isDimmed && "opacity-40",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2 text-foreground">
                      <span className="size-2 shrink-0 rounded-[2.5px]" style={{ backgroundColor: color }} aria-hidden />
                      <span className="truncate">{seg.label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3 tabular-nums">
                      <span className="font-medium text-foreground">{formatChartValue(seg.value, format)}</span>
                      <span className="w-10 text-end text-muted-foreground">{pct.toFixed(0)}%</span>
                    </span>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      )}
    </ChartFrame>
  );
}
