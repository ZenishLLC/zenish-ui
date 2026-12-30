"use client";

import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const tones = { ink: "bg-control", brand: "bg-brand", success: "bg-success", warning: "bg-chart-3", destructive: "bg-destructive" };

export type ProgressProps = Omit<ComponentProps<typeof ProgressPrimitive.Root>, "children"> & {
  /** `null` shows an indeterminate bar. */
  value: number | null;
  label?: ReactNode;
  /** Replaces the percentage, for example "3 of 12 files". `null` leaves it out. */
  valueLabel?: ReactNode;
  tone?: keyof typeof tones;
  size?: "sm" | "md";
};

export function Progress({ className, value, label, valueLabel, tone = "ink", size = "md", ...props }: ProgressProps) {
  return (
    <ProgressPrimitive.Root data-slot="progress" value={value} className={cn("flex w-full flex-col gap-2", className)} {...props}>
      {label || valueLabel ? (
        <div className="flex items-baseline justify-between gap-4 text-[13px]">
          <ProgressPrimitive.Label className="font-medium">{label}</ProgressPrimitive.Label>
          {valueLabel === undefined ? (
            <ProgressPrimitive.Value className="text-muted-foreground tabular-nums" />
          ) : valueLabel === null ? null : (
            <span className="text-muted-foreground tabular-nums">{valueLabel}</span>
          )}
        </div>
      ) : null}
      <ProgressPrimitive.Track className={cn("overflow-hidden rounded-full bg-foreground/9", size === "sm" ? "h-[3px]" : "h-1")}>
        <ProgressPrimitive.Indicator
          className={cn(
            "h-full rounded-full transition-[width] duration-500 ease-out",
            tones[tone],
            value === null && "w-2/5 animate-marquee [--marquee-duration:1.4s] [--marquee-gap:-15rem]",
          )}
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
}
