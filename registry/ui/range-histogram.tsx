"use client";

import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

export type RangeHistogramProps = {
  /** How many results fall in each equal step from `min` to `max`. */
  counts: number[];
  min: number;
  max: number;
  step?: number;
  value?: [number, number];
  defaultValue?: [number, number];
  onValueChange?: (value: [number, number]) => void;
  formatValue?: (value: number) => string;
  label: string;
  /** Word for a result, such as "homes". */
  noun?: string;
  className?: string;
};

/** A range slider under the shape of the data, so people see what a limit would cut off. */
export function RangeHistogram({ counts, min, max, step = 1, value, defaultValue, onValueChange, formatValue = String, label, noun = "results", className }: RangeHistogramProps) {
  const [inner, setInner] = useState<[number, number]>(defaultValue ?? [min, max]);
  const range = value ?? inner;
  const top = Math.max(1, ...counts);
  const width = (max - min) / counts.length;
  const inside = (i: number) => {
    const middle = min + (i + 0.5) * width;
    return middle >= range[0] && middle <= range[1];
  };
  const total = counts.reduce((sum, count, i) => sum + (inside(i) ? count : 0), 0);
  return (
    <div data-slot="range-histogram" className={cn("w-full", className)}>
      <div aria-hidden className="flex h-20 items-end gap-0.5 px-2">
        {counts.map((count, i) => (
          <span key={i} className={cn("flex-1 rounded-t-[3px] transition-colors duration-200", inside(i) ? "bg-control" : "bg-foreground/14")} style={{ height: `${Math.max(3, (count / top) * 100)}%` }} />
        ))}
      </div>
      <Slider<readonly number[]>
        aria-label={label}
        className="-mt-2.5"
        min={min}
        max={max}
        step={step}
        value={range}
        minStepsBetweenValues={1}
        onValueChange={(next) => {
          const pair: [number, number] = [next[0]!, next[1]!];
          setInner(pair);
          onValueChange?.(pair);
        }}
      />
      <div className="mt-1 flex items-baseline justify-between text-[13px]">
        <span className="font-medium tabular-nums">{formatValue(range[0])} to {formatValue(range[1])}</span>
        <span role="status" className="text-muted-foreground tabular-nums">{total.toLocaleString("en-US")} {noun}</span>
      </div>
    </div>
  );
}
