"use client";
import { type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type RateLimitsProps = Omit<ComponentProps<"div">, keyof RateLimitsData> & RateLimitsData;
type RateLimitsData = { limits: { label: string; used: number; max: number; reset: string }[] };
export function RateLimits({ limits, className, ...props }: RateLimitsProps) {
  return (
    <div data-slot="rate-limits" className={cn("grid w-full max-w-xs gap-5 text-[13px]", className)} {...props}>
      {limits.map((l) => (
        <div key={l.label}>
          <div className="flex justify-between gap-2 font-medium">
            {l.label}
            <span className="tabular-nums">
              {l.used.toLocaleString("en-US")} / {l.max.toLocaleString("en-US")}
            </span>
          </div>
          <div className="my-2 h-1.5 overflow-hidden rounded-full bg-foreground/10">
            <div
              className={cn("h-full rounded-full", l.used >= l.max * 0.9 ? "bg-chart-3" : "bg-control")}
              style={{ width: (100 * l.used) / Math.max(1, l.max) + "%" }}
            />
          </div>
          <span className="text-xs text-muted-foreground">Resets {l.reset}</span>
        </div>
      ))}
    </div>
  );
}
