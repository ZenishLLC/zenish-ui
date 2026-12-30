"use client";

import { PauseIcon, PlayIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type ComponentProps } from "react";
import { ChartFrame } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, type ChartFormat } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type RaceFrame = {
  period: string;
  values: Record<string, number>;
};

export type RaceEntity = {
  key: string;
  label: string;
  color?: string;
};

export type RaceBarChartProps = Omit<ComponentProps<"figure">, "children"> & {
  frames: readonly RaceFrame[];
  entities: readonly RaceEntity[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  intervalMs?: number;
  /** Initial frame index (uncontrolled) or controlled value. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (frameIndex: number) => void;
  loading?: boolean;
  emptyMessage?: string;
};

export function RaceBarChart({
  frames,
  entities,
  format = "compact",
  height = 224,
  label = "Race bar chart",
  intervalMs = 1100,
  value,
  defaultValue,
  onValueChange,
  loading = false,
  emptyMessage,
  className,
  ...props
}: RaceBarChartProps) {
  const reduced = useReducedMotion();
  const lastIdx = Math.max(0, frames.length - 1);
  const [internalIdx, setInternalIdx] = useState(defaultValue ?? lastIdx);
  const [playing, setPlaying] = useState(false);

  const frameIdx = Math.max(0, Math.min(lastIdx, value ?? internalIdx));
  const setFrameIdx = (next: number) => {
    const clamped = Math.max(0, Math.min(lastIdx, next));
    if (value == null) setInternalIdx(clamped);
    onValueChange?.(clamped);
  };

  useEffect(() => {
    if (!playing || frames.length <= 1) return;
    const id = window.setInterval(() => {
      setInternalIdx((prev) => {
        const next = prev >= frames.length - 1 ? 0 : prev + 1;
        onValueChange?.(next);
        return next;
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [playing, frames.length, intervalMs, onValueChange]);

  const current = frames[frameIdx];
  const colorMap = new Map(entities.map((e, i) => [e.key, getSeriesColor(i, e.color)]));
  const ranked = current
    ? entities
        .map((e) => ({ ...e, value: Math.max(0, current.values[e.key] ?? 0), color: colorMap.get(e.key)! }))
        .sort((a, b) => b.value - a.value)
    : [];
  const maxVal = Math.max(1, ...ranked.map((r) => r.value));

  const announcement = current
    ? `${current.period}: #1 ${ranked[0]?.label ?? ""} at ${formatChartValue(ranked[0]?.value ?? 0, format)}`
    : "";

  const summary =
    frames.length > 0 && ranked[0]
      ? `${label}. ${frames.length} periods. Current period ${current?.period ?? ""}, leader ${ranked[0].label} (${formatChartValue(ranked[0].value, format)}).`
      : `${label}. No frames available.`;

  return (
    <ChartFrame
      data-slot="race-bar-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={frames.length === 0 || entities.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      {...props}
    >
      {() => (
        <div className="flex h-full w-full flex-col justify-between gap-2.5">
          <div className="flex flex-1 flex-col justify-center gap-2 overflow-hidden">
            {ranked.map((item) => {
              const pct = Math.max(3, (item.value / maxVal) * 100);
              return (
                <motion.div
                  key={item.key}
                  layout={!reduced}
                  transition={reduced ? instant : motionPresets.glide}
                  className="grid grid-cols-[68px_1fr_52px] items-center gap-2.5 text-xs"
                >
                  <span className="truncate text-end font-medium text-muted-foreground">{item.label}</span>
                  <div className="h-5 w-full overflow-hidden rounded-md bg-tray">
                    <motion.div
                      className="h-full rounded-md"
                      style={{ backgroundColor: item.color }}
                      initial={false}
                      animate={{ width: `${pct}%` }}
                      transition={reduced ? instant : motionPresets.glide}
                    />
                  </div>
                  <span className="text-end font-semibold text-foreground tabular-nums">
                    {formatChartValue(item.value, format)}
                  </span>
                </motion.div>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 border-t border-border pt-2">
            <button
              type="button"
              aria-label={playing ? "Pause race" : "Play race"}
              onClick={() => {
                if (!playing && frameIdx >= lastIdx) setFrameIdx(0);
                setPlaying((p) => !p);
              }}
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {playing ? <PauseIcon className="size-3.5" /> : <PlayIcon className="size-3.5" />}
            </button>

            <input
              type="range"
              aria-label="Timeline period"
              min={0}
              max={lastIdx}
              step={1}
              value={frameIdx}
              onChange={(e) => {
                setPlaying(false);
                setFrameIdx(Number(e.target.value));
              }}
              className="h-1.5 flex-1 cursor-pointer accent-brand"
            />

            <span className="w-12 shrink-0 text-end text-xs font-medium text-foreground tabular-nums">
              {current?.period ?? ""}
            </span>
          </div>
        </div>
      )}
    </ChartFrame>
  );
}
