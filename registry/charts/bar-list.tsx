"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, mixColor, type ChartFormat } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type BarListItem = {
  key: string;
  label: string;
  value: number;
  hint?: string;
  color?: string;
};

export type BarListProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly BarListItem[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  sort?: "desc" | "asc" | "none";
  color?: string;
  showShare?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

/** Ranked horizontal progress list with tinted fill bars behind crisp text labels. */
export function BarList({
  data,
  format = "compact",
  height,
  label = "Bar list",
  sort = "desc",
  color,
  showShare = false,
  loading = false,
  emptyMessage,
  className,
  ...props
}: BarListProps) {
  const reduced = useReducedMotion();
  const ordered =
    sort === "none"
      ? [...data]
      : [...data].sort((a, b) => (sort === "desc" ? b.value - a.value : a.value - b.value));

  const max = Math.max(1, ...ordered.map((d) => Math.max(0, d.value)));
  const total = ordered.reduce((s, d) => s + Math.max(0, d.value), 0);
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: ordered.length });

  const activeItem = activeIndex != null ? ordered[activeIndex] : undefined;
  const announcement = activeItem
    ? `${activeItem.label}: ${formatChartValue(activeItem.value, format)}${
        total > 0 ? ` (${((activeItem.value / total) * 100).toFixed(1)}%)` : ""
      }`
    : "";

  const summary =
    ordered.length > 0
      ? `${label}. Top item: ${ordered[0]!.label} (${formatChartValue(ordered[0]!.value, format)}) across ${ordered.length} items.`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="bar-list"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height ?? (ordered.length ? ordered.length * 38 - 6 : 184)}
      loading={loading}
      empty={ordered.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      {...props}
    >
      {() => (
        <div
          role="list"
          aria-label={label}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          onPointerLeave={() => setActiveIndex(null)}
          className="flex h-full w-full flex-col justify-center gap-1.5 rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {ordered.map((item, i) => {
            const ratio = Math.max(0, Math.min(1, item.value / max));
            const itemColor = item.color ?? color ?? getSeriesColor(0);
            const isActive = activeIndex === i;
            const isDimmed = activeIndex != null && !isActive;

            return (
              <div
                key={item.key}
                role="listitem"
                onPointerEnter={() => setActiveIndex(i)}
                className={cn(
                  "relative flex min-h-8 items-center justify-between gap-3 overflow-hidden rounded-lg px-2.5 text-xs transition-opacity duration-150",
                  isDimmed && "opacity-45",
                )}
              >
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 start-0 rounded-[4px]"
                  style={{
                    width: `${Math.max(4, ratio * 100)}%`,
                    backgroundColor: mixColor(itemColor, isActive ? 24 : 15),
                    transformOrigin: "left center",
                  }}
                  initial={reduced ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={reduced ? instant : { ...motionPresets.settle, delay: Math.min(0.24, i * 0.03) }}
                />

                <span className="relative z-10 flex min-w-0 items-center gap-2 font-medium text-foreground">
                  <span className="truncate">{item.label}</span>
                  {item.hint ? <span className="hidden truncate text-[11px] font-normal text-muted-foreground sm:inline">{item.hint}</span> : null}
                </span>

                <span className="relative z-10 flex shrink-0 items-center gap-2 tabular-nums">
                  <span className="font-semibold text-foreground">{formatChartValue(item.value, format)}</span>
                  {showShare && total > 0 ? (
                    <span className="w-9 text-end text-[11px] text-muted-foreground">
                      {Math.round((item.value / total) * 100)}%
                    </span>
                  ) : null}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </ChartFrame>
  );
}
