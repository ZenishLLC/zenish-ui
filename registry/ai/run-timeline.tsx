"use client";
import { type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type RunTimelineProps = Omit<ComponentProps<"ol">, keyof RunTimelineData> & RunTimelineData;
type RunTimelineData = { events: { label: string; time: string; detail: string; active?: boolean }[] };
export function RunTimeline({ events, className, ...props }: RunTimelineProps) {
  return (
    <ol data-slot="run-timeline" className={cn("w-full max-w-md divide-y rounded-2xl border bg-card text-sm wrap-anywhere shadow-xs [--pad:1.25rem]", className)} {...props}>
      {events.map((e, i) => (
        <li key={i} className="flex gap-4 px-(--pad) py-3.5">
          <time className="w-9 shrink-0 text-[13px] leading-5 text-muted-foreground tabular-nums">{e.time}</time>
          <div className="relative ps-4">
            <span
              className={cn(
                "absolute top-1.5 -start-1 size-2 rounded-full ring-4",
                e.active ? "bg-brand ring-brand/10" : "bg-foreground/30 ring-transparent",
              )}
            />
            <h3 className="font-medium">{e.active && <span className="sr-only">Current step. </span>}{e.label}</h3>
            <p className="mt-0.5 text-[13px] text-muted-foreground">{e.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
