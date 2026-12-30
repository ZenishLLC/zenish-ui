"use client";

import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Value = number | readonly number[];

export type SliderProps<V extends Value = number> = Omit<ComponentProps<typeof SliderPrimitive.Root<V>>, "children"> & {
  label?: ReactNode;
  /** Formats the value beside the label and in the drag bubble. */
  formatValue?: (value: number) => string;
  /** Tick labels, evenly spaced under the track. */
  marks?: string[];
};

/** Pass an array value for a range. The bubble shows only while a thumb is held or focused. */
export function Slider<V extends Value = number>({ className, label, formatValue = String, marks, value, defaultValue, "aria-label": ariaLabel, ...props }: SliderProps<V>) {
  const start = value ?? defaultValue ?? (0 as V);
  const thumbs = Array.isArray(start) ? start.length : 1;
  return (
    <SliderPrimitive.Root data-slot="slider" value={value} defaultValue={defaultValue} thumbAlignment="edge" className={cn("flex w-full flex-col gap-1.5 data-disabled:opacity-50", className)} {...props}>
      {label ? (
        <div className="flex items-baseline justify-between gap-4 text-[13px]">
          <SliderPrimitive.Label className="font-medium">{label}</SliderPrimitive.Label>
          <SliderPrimitive.Value className="text-muted-foreground tabular-nums">{(_, values) => values.map(formatValue).join(" to ")}</SliderPrimitive.Value>
        </div>
      ) : null}
      <SliderPrimitive.Control className="group/slider flex h-5 w-full touch-none items-center select-none">
        <SliderPrimitive.Track className="h-1 w-full rounded-full bg-foreground/12 transition-[height] duration-200 ease-out group-hover/slider:h-1.5">
          <SliderPrimitive.Indicator className="rounded-full bg-control" />
          {Array.from({ length: thumbs }, (_, index) => (
            <SliderPrimitive.Thumb
              key={index}
              index={index}
              aria-label={ariaLabel ? (thumbs > 1 ? `${ariaLabel}, ${index ? "maximum" : "minimum"}` : ariaLabel) : undefined}
              className="group/thumb size-4 rounded-full bg-white shadow-[0_0_0_1px_hsl(var(--shade)/0.12),var(--shadow-sm)] transition-[scale] duration-200 ease-out outline-none has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring data-dragging:scale-112"
            />
          ))}
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
      {marks ? (
        <div className="flex justify-between px-0.5 text-xs text-muted-foreground tabular-nums" aria-hidden>
          {marks.map((mark) => (
            <span key={mark}>{mark}</span>
          ))}
        </div>
      ) : null}
    </SliderPrimitive.Root>
  );
}
