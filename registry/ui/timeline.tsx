import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const tones = { neutral: "text-muted-foreground", brand: "text-brand", success: "text-success", warning: "text-warning", destructive: "text-destructive" };

export type TimelineEvent = {
  id: string;
  title: ReactNode;
  time?: string;
  icon?: ReactNode;
  tone?: keyof typeof tones;
  /** Comment, diff or attachment under the title. */
  content?: ReactNode;
};

export function Timeline({ className, events, ...props }: ComponentProps<"ol"> & { events: TimelineEvent[] }) {
  return (
    <ol data-slot="timeline" className={cn("flex w-full flex-col", className)} {...props}>
      {events.map((event) => (
        <li key={event.id} className="group/event relative flex gap-3 pb-5 last:pb-0">
          <span aria-hidden className="absolute start-3 top-7 bottom-1 w-px bg-border group-last/event:hidden" />
          <span className={cn("grid size-6 shrink-0 place-items-center", tones[event.tone ?? "neutral"])}>
            {event.icon ? (
              <span className="grid size-6 place-items-center rounded-full bg-[color-mix(in_oklab,currentColor_12%,transparent)] [&_svg]:size-3.5">{event.icon}</span>
            ) : (
              <span className="size-2 rounded-full bg-current ring-4 ring-[color-mix(in_oklab,currentColor_16%,transparent)]" />
            )}
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <div className="flex items-baseline justify-between gap-x-3">
              <div className="min-w-0 text-[13px] text-pretty">{event.title}</div>
              {event.time ? <time className="shrink-0 text-xs text-muted-foreground tabular-nums">{event.time}</time> : null}
            </div>
            {event.content ? <div className="mt-2 text-[13px]">{event.content}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
