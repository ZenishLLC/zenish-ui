"use client";
import { type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type ActivityLogProps = Omit<ComponentProps<"ol">, keyof ActivityLogData> & ActivityLogData;
type ActivityLogData = { events: { time: string; actor: string; action: string; failed?: boolean }[] };
export function ActivityLog({ events, className, ...props }: ActivityLogProps) {
  return (
    <ol
      data-slot="activity-log"
      className={cn("w-full max-w-sm text-[13px] tabular-nums wrap-anywhere", className)}
      {...props}
    >
      {events.map((e, i) => (
        <li key={i} className="flex items-baseline gap-2 border-b py-2 last:border-0">
          <time className="font-mono text-xs text-muted-foreground">{e.time}</time>
          <span
            className={cn(
              "size-1.5 shrink-0 rounded-full self-center",
              e.failed ? "bg-destructive" : "bg-foreground/30",
            )}
          />
          <span>
            <strong className="font-medium">{e.actor}</strong> {e.action}
          </span>
        </li>
      ))}
    </ol>
  );
}
