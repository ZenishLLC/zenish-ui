"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartTooltip } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, mixColor, truncateLabel, type ChartFormat } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type TreemapItem = {
  id: string;
  label: string;
  value: number;
  group?: string;
  color?: string;
};

export type TreemapProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly TreemapItem[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  gap?: number;
  loading?: boolean;
  emptyMessage?: string;
};

type RectTile = TreemapItem & {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
};

/** Recursive slice-and-dice squarified partition preserving aspect ratios. */
function layoutTreemap(
  items: readonly (TreemapItem & { color: string })[],
  x: number,
  y: number,
  w: number,
  h: number,
): RectTile[] {
  if (items.length === 0 || w <= 0 || h <= 0) return [];
  if (items.length === 1) {
    return [{ ...items[0]!, x, y, w, h }];
  }

  const total = items.reduce((sum, item) => sum + item.value, 0);
  if (total <= 0) return [];

  let bestSplit = 1;
  let running = 0;
  const half = total / 2;
  let bestDiff = Infinity;
  for (let i = 0; i < items.length - 1; i++) {
    running += items[i]!.value;
    const diff = Math.abs(running - half);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSplit = i + 1;
    }
  }

  const left = items.slice(0, bestSplit);
  const right = items.slice(bestSplit);
  const leftRatio = left.reduce((s, item) => s + item.value, 0) / total;

  if (w >= h) {
    const splitW = w * leftRatio;
    return [...layoutTreemap(left, x, y, splitW, h), ...layoutTreemap(right, x + splitW, y, w - splitW, h)];
  }
  const splitH = h * leftRatio;
  return [...layoutTreemap(left, x, y, w, splitH), ...layoutTreemap(right, x, y + splitH, w, h - splitH)];
}

export function Treemap({
  data,
  format = "compact",
  height = 220,
  label = "Treemap",
  gap = 3,
  loading = false,
  emptyMessage,
  className,
  ...props
}: TreemapProps) {
  const reduced = useReducedMotion();
  const positive = [...data].filter((d) => Number.isFinite(d.value) && d.value > 0).sort((a, b) => b.value - a.value);
  const total = positive.reduce((sum, d) => sum + d.value, 0);
  const groups = [...new Set(positive.map((d) => d.group ?? d.id))];
  const groupColors = new Map(groups.map((g, i) => [g, getSeriesColor(i)]));

  const colored = positive.map((item, i) => ({
    ...item,
    color: item.color ?? groupColors.get(item.group ?? item.id) ?? getSeriesColor(i),
  }));

  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: colored.length });
  const activeItem = activeIndex != null ? colored[activeIndex] : undefined;
  const announcement = activeItem
    ? `${activeItem.label}: ${formatChartValue(activeItem.value, format)} (${total > 0 ? ((activeItem.value / total) * 100).toFixed(1) : "0"}%)`
    : "";

  const summary =
    colored.length > 0
      ? `${label}. ${colored.length} tiles totaling ${formatChartValue(total, format)}. Largest: ${colored[0]!.label} (${formatChartValue(colored[0]!.value, format)}).`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="treemap"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={colored.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      {...props}
    >
      {({ width, height: h }) => {
        const tiles = layoutTreemap(colored, 0, 0, width, h);
        const activeTile = activeIndex != null ? tiles[activeIndex] : undefined;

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
              {tiles.map((tile, i) => {
                // Outer tiles stay flush with the card, so the gap is only between tiles.
                const tx = tile.x + (tile.x > 0.5 ? gap / 2 : 0);
                const ty = tile.y + (tile.y > 0.5 ? gap / 2 : 0);
                const tw = Math.max(2, tile.x + tile.w - tx - (tile.x + tile.w < width - 0.5 ? gap / 2 : 0));
                const th = Math.max(2, tile.y + tile.h - ty - (tile.y + tile.h < h - 0.5 ? gap / 2 : 0));
                const isActive = activeIndex === i;
                const isDimmed = activeIndex != null && !isActive;
                const showTitle = tw >= 54 && th >= 28;
                const showValue = tw >= 54 && th >= 44;
                const maxChars = Math.max(4, Math.floor((tw - 18) / 5.7));

                return (
                  <motion.g
                    key={tile.id}
                    onPointerEnter={() => setActiveIndex(i)}
                    style={{ opacity: isDimmed ? 0.35 : 1, transition: "opacity 150ms ease", cursor: "pointer" }}
                    initial={reduced ? false : { opacity: 0, scale: 0.96 }}
                    animate={{ opacity: isDimmed ? 0.35 : 1, scale: 1 }}
                    transition={reduced ? instant : { ...motionPresets.settle, delay: Math.min(0.24, i * 0.025) }}
                  >
                    <rect
                      x={tx}
                      y={ty}
                      width={tw}
                      height={th}
                      rx={5}
                      fill={mixColor(tile.color, isActive ? 34 : 22)}
                    />
                    {showTitle ? (
                      <text x={tx + 10} y={ty + 19} fontSize={12} fontWeight={500} fill="var(--foreground)">
                        {truncateLabel(tile.label, maxChars)}
                      </text>
                    ) : null}
                    {showValue ? (
                      <text
                        x={tx + 10}
                        y={ty + 35}
                        fontSize={11}
                        fill="var(--foreground)"
                        fillOpacity={0.7}
                        style={{ fontVariantNumeric: "tabular-nums" }}
                      >
                        {formatChartValue(tile.value, format)}
                      </text>
                    ) : null}
                  </motion.g>
                );
              })}
            </svg>

            <ChartTooltip
              open={activeTile != null}
              x={activeTile ? activeTile.x + activeTile.w / 2 : 0}
              y={activeTile ? Math.min(h - 76, Math.max(8, activeTile.y + 8)) : 10}
              containerWidth={width}
              title={activeTile?.label ?? ""}
              entries={
                activeTile
                  ? [
                      {
                        key: "val",
                        label: activeTile.group ?? "Value",
                        value: formatChartValue(activeTile.value, format),
                        color: activeTile.color,
                      },
                      {
                        key: "share",
                        label: "Share",
                        value: `${total > 0 ? ((activeTile.value / total) * 100).toFixed(1) : "0"}%`,
                        color: activeTile.color,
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
