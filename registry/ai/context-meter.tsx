"use client";
import { type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type ContextMeterProps = Omit<ComponentProps<"div">, keyof ContextMeterData> & ContextMeterData;
type ContextMeterData = { used: number; limit: number };
export function ContextMeter({ used, limit, className, ...props }: ContextMeterProps) {
  const percent = Math.round((100 * used) / Math.max(1, limit));
  return (
    <div
      data-slot="context-meter"
      className={cn("inline-flex items-center gap-3 text-sm tabular-nums", className)}
      {...props}
    >
      <svg aria-hidden viewBox="0 0 36 36" className="size-12 -rotate-90 fill-none stroke-4">
        <circle cx="18" cy="18" r="15" className="stroke-foreground/10" />
        <circle
          cx="18"
          cy="18"
          r="15"
          pathLength={100}
          strokeDasharray={Math.min(percent, 100) + " 100"}
          className={percent >= 90 ? "stroke-warning" : "stroke-control"}
        />
      </svg>
      <div>
        <div className="font-medium">{percent}% context used</div>
        <div className="mt-0.5 text-[13px] text-muted-foreground">
          {used.toLocaleString("en-US")} of {limit.toLocaleString("en-US")} tokens
        </div>
      </div>
    </div>
  );
}
