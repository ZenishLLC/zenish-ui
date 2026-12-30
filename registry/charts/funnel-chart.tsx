"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartTooltip } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, mixColor, truncateLabel, type ChartFormat } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type FunnelStage = {
  id: string;
  label: string;
  value: number;
  color?: string;
};

export type FunnelChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly FunnelStage[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  loading?: boolean;
  emptyMessage?: string;
};

export function FunnelChart({
  data,
  format = "compact",
  height = 220,
  label = "Funnel chart",
  loading = false,
  emptyMessage,
  className,
  ...props
}: FunnelChartProps) {
  const reduced = useReducedMotion();
  const stages = data.filter((d) => Number.isFinite(d.value) && d.value >= 0);
  const peak = Math.max(1, ...stages.map((s) => s.value));
  const firstVal = stages[0]?.value ?? 1;
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: stages.length });

  const activeStage = activeIndex != null ? stages[activeIndex] : undefined;
  const prevStage = activeIndex != null && activeIndex > 0 ? stages[activeIndex - 1] : undefined;
  const stepConv =
    activeStage && prevStage && prevStage.value > 0
      ? `${((activeStage.value / prevStage.value) * 100).toFixed(1)}%`
      : "100%";

  const announcement = activeStage
    ? `${activeStage.label}: ${formatChartValue(activeStage.value, format)}, ${((activeStage.value / Math.max(1, firstVal)) * 100).toFixed(1)}% of top`
    : "";

  const summary =
    stages.length > 0
      ? `${label}. ${stages.length} stages from ${stages[0]!.label} (${formatChartValue(stages[0]!.value, format)}) to ${stages[stages.length - 1]!.label} (${formatChartValue(stages[stages.length - 1]!.value, format)}).`
      : `${label}. No data available.`;

  return (
    <ChartFrame
      data-slot="funnel-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={stages.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      {...props}
    >
      {({ width, height: h }) => {
        const leftCol = Math.min(92, Math.max(66, width * 0.24));
        const rightCol = Math.min(72, Math.max(54, width * 0.18));
        const funnelW = Math.max(70, width - leftCol - rightCol);
        const padY = 8;
        const gap = 6;
        const rowH = Math.max(18, (h - padY * 2 - gap * Math.max(0, stages.length - 1)) / stages.length);
        const centerX = leftCol + funnelW / 2;

        const widthFor = (val: number) => Math.max(14, (val / peak) * funnelW);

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
              {stages.map((stage, i) => {
                const y = padY + i * (rowH + gap);
                const topW = widthFor(stage.value);
                const next = stages[i + 1];
                const botW = next ? widthFor(next.value) : Math.max(12, topW * 0.82);
                const x1L = centerX - topW / 2;
                const x1R = centerX + topW / 2;
                const x2L = centerX - botW / 2;
                const x2R = centerX + botW / 2;
                const midY = y + rowH * 0.55;
                const pathD = `M ${x1L} ${y} L ${x1R} ${y} C ${x1R} ${midY}, ${x2R} ${midY}, ${x2R} ${y + rowH} L ${x2L} ${y + rowH} C ${x2L} ${midY}, ${x1L} ${midY}, ${x1L} ${y} Z`;
                const color = stage.color ?? getSeriesColor(0);
                const tint = Math.max(20, 92 - i * 16);
                const isActive = activeIndex === i;
                const isDimmed = activeIndex != null && !isActive;
                const overallPct = firstVal > 0 ? Math.round((stage.value / firstVal) * 100) : 0;

                return (
                  <motion.g
                    key={stage.id}
                    onPointerEnter={() => setActiveIndex(i)}
                    style={{ opacity: isDimmed ? 0.32 : 1, transition: "opacity 150ms ease", cursor: "pointer" }}
                    initial={reduced ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: isDimmed ? 0.32 : 1, y: 0 }}
                    transition={reduced ? instant : { ...motionPresets.settle, delay: i * 0.05 }}
                  >
                    <text
                      x={leftCol - 10}
                      y={y + rowH / 2}
                      dy="0.35em"
                      textAnchor="end"
                      fontSize={11}
                      fontWeight={isActive ? 600 : 500}
                      fill={isActive ? "var(--foreground)" : "var(--muted-foreground)"}
                    >
                      {truncateLabel(stage.label, width < 310 ? 8 : 12)}
                    </text>

                    <path
                      d={pathD}
                      fill={mixColor(color, isActive ? Math.min(100, tint + 8) : tint)}
                      stroke={isActive ? color : "none"}
                      strokeWidth={isActive ? 1.5 : 0}
                    />

                    <text
                      x={leftCol + funnelW + 10}
                      y={y + rowH / 2 - 4}
                      dy="0.35em"
                      textAnchor="start"
                      fontSize={11}
                      fontWeight={600}
                      fill="var(--foreground)"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {formatChartValue(stage.value, format)}
                    </text>
                    <text
                      x={leftCol + funnelW + 10}
                      y={y + rowH / 2 + 10}
                      dy="0.35em"
                      textAnchor="start"
                      fontSize={11}
                      fill="var(--muted-foreground)"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {overallPct}%
                    </text>
                  </motion.g>
                );
              })}
            </svg>

            <ChartTooltip
              open={activeStage != null}
              x={centerX}
              y={activeIndex != null ? Math.min(h - 78, Math.max(8, padY + activeIndex * (rowH + gap))) : 10}
              containerWidth={width}
              title={activeStage?.label ?? ""}
              entries={
                activeStage
                  ? [
                      {
                        key: "count",
                        label: "Count",
                        value: formatChartValue(activeStage.value, format),
                        color: activeStage.color ?? getSeriesColor(0),
                      },
                      {
                        key: "step",
                        label: "Step conv.",
                        value: stepConv,
                        color: activeStage.color ?? getSeriesColor(0),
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
