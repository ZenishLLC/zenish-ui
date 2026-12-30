"use client";
import { type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type ActivityLogProps = Omit<ComponentProps<"ol">, keyof ActivityLogData> & ActivityLogData;
type ActivityLogData = { events: { time: string; actor: string; action: string; failed?: boolean }[] };
export function ActivityLog({ events, className, ...props }: ActivityLogProps) {
  return (
    <ol
      data-slot="activity-log"
      className={cn("w-full max-w-md divide-y rounded-2xl border bg-card text-sm wrap-anywhere shadow-xs [--pad:1.25rem]", className)}
      {...props}
    >
      {events.map((e, i) => (
        <li key={i} className="flex items-baseline gap-3 px-(--pad) py-3.5">
          <time className="shrink-0 text-[13px] tabular-nums text-muted-foreground">{e.time}</time>
          <span
            className={cn(
              "size-1.5 shrink-0 rounded-full mt-[7px] self-start",
              e.failed ? "bg-destructive" : "bg-foreground/30",
            )}
          />
          <span>
            {e.failed && <span className="sr-only">Failed. </span>}<strong className="font-medium">{e.actor}</strong> {e.action}
          </span>
        </li>
      ))}
    </ol>
  );
}
