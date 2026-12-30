"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartTooltip } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, mixColor, truncateLabel, type ChartFormat } from "@/lib/chart-utils";
import { instant } from "@/lib/motion";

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
        const slot = width / stages.length;
        const barW = Math.max(14, slot * 0.58);
        const top = 24;
        const base = h - 38;
        const heightFor = (value: number) => Math.max(2, (value / peak) * (base - top));
        const activeX = activeIndex != null ? activeIndex * slot + barW / 2 : 0;
        const maxChars = Math.max(4, Math.floor((slot - 6) / 5.8));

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
              <line x1={0} x2={width} y1={base} y2={base} stroke="var(--input)" />
              {stages.map((stage, i) => {
                const x = i * slot;
                const barH = heightFor(stage.value);
                const next = stages[i + 1];
                const color = stage.color ?? getSeriesColor(0);
                const isDimmed = activeIndex != null && activeIndex !== i;
                const share = firstVal > 0 ? Math.round((stage.value / firstVal) * 100) : 0;
                return (
                  <motion.g
                    key={stage.id}
                    onPointerEnter={() => setActiveIndex(i)}
                    initial={reduced ? false : { opacity: 0 }}
                    animate={{ opacity: isDimmed ? 0.4 : 1 }}
                    transition={reduced ? instant : { duration: 0.25, delay: activeIndex == null ? i * 0.05 : 0 }}
                  >
                    <rect x={x} y={0} width={slot} height={h} fill="transparent" />
                    {next ? (
                      <polygon points={`${x + barW},${base - barH} ${x + slot},${base - heightFor(next.value)} ${x + slot},${base} ${x + barW},${base}`} fill={mixColor(color, 14)} />
                    ) : null}
                    <path d={`M${x} ${base}v${-(barH - 2)}q0 -2 2 -2h${barW - 4}q2 0 2 2v${barH - 2}z`} fill={color} />
                    <text x={x} y={base - barH - 8} fontSize={12} fontWeight={500} fill="var(--foreground)" style={{ fontVariantNumeric: "tabular-nums" }}>
                      {formatChartValue(stage.value, format)}
                    </text>
                    <text x={x} y={base + 17} fontSize={11} fill="var(--foreground)">
                      {truncateLabel(stage.label, maxChars)}
                    </text>
                    <text x={x} y={base + 32} fontSize={11} fill="var(--muted-foreground)" style={{ fontVariantNumeric: "tabular-nums" }}>
                      {share}%
                    </text>
                  </motion.g>
                );
              })}
            </svg>

            <ChartTooltip
              open={activeStage != null}
              x={activeX}
              y={10}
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
                        label: "From the step before",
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
