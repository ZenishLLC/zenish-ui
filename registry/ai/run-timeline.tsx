"use client";
import { type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type RunTimelineProps = Omit<ComponentProps<"ol">, keyof RunTimelineData> & RunTimelineData;
type RunTimelineData = { events: { label: string; time: string; detail: string; active?: boolean }[] };
export function RunTimeline({ events, className, ...props }: RunTimelineProps) {
  return (
    <ol data-slot="run-timeline" className={cn("w-full max-w-xs text-sm wrap-anywhere", className)} {...props}>
      {events.map((e, i) => (
        <li key={i} className="flex gap-4">
          <time className="w-12 shrink-0 text-xs leading-5 text-muted-foreground tabular-nums">{e.time}</time>
          <div className="relative border-s ps-4 pb-5 last:pb-2">
            <span
              className={cn(
                "absolute top-1.5 -start-1 size-2 rounded-full ring-4 ring-background",
                e.active ? "bg-brand" : "bg-foreground/45",
              )}
            />
            <h3 className="font-medium">{e.label}</h3>
            <p className="mt-0.5 text-[13px] text-muted-foreground">{e.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
