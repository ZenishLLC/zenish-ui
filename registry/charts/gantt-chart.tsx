"use client";

import { useState, type ComponentProps } from "react";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const day = 86_400_000;
export type GanttTask = {
  id: string;
  name: string;
  /** ISO days, such as "2027-02-08". The end day is included. */
  start: string;
  end: string;
  owner?: string;
  /** 0 to 1. */
  progress?: number;
  color?: string;
  /** Ids of tasks that must finish first. */
  after?: string[];
};
export type GanttChartProps = Omit<ComponentProps<"div">, "onSelect"> & {
  tasks: GanttTask[];
  label?: string;
  /** ISO day to mark as today. */
  today?: string;
  /** Pixels per day. */
  dayWidth?: number;
  onSelect?: (id: string) => void;
};

const at = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const row = 44;
const short = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** Tasks on a shared time line, with progress and dependencies. Scrolls inside its own frame. */
export function GanttChart({ tasks, label = "Schedule", today, dayWidth = 22, onSelect, className, ...props }: GanttChartProps) {
  const [active, setActive] = useState<string>();
  if (!tasks.length) return <p data-slot="gantt-chart" className={cn("rounded-2xl border border-dashed border-foreground/20 py-12 text-center text-[13px] text-muted-foreground", className)}>No tasks scheduled yet.</p>;
  const first = Math.min(...tasks.map((task) => at(task.start)));
  const from = first - ((new Date(first).getUTCDay() + 6) % 7) * day;
  const days = Math.max(14, Math.ceil((Math.max(...tasks.map((task) => at(task.end))) - from) / day) + 3);
  const x = (iso: string) => ((at(iso) - from) / day) * dayWidth;
  const weeks = Array.from({ length: Math.ceil(days / 7) }, (_, i) => new Date(from + i * 7 * day));
  const index = new Map(tasks.map((task, i) => [task.id, i]));
  const links = tasks.flatMap((task, i) => (task.after ?? []).flatMap((id) => (index.has(id) ? [{ id: `${id}-${task.id}`, from: tasks[index.get(id)!]!, a: index.get(id)!, to: task, b: i }] : [])));
  return (
    <div data-slot="gantt-chart" role="group" aria-label={label} className={cn("grid w-full grid-cols-[minmax(7rem,30%)_minmax(0,1fr)] overflow-hidden rounded-2xl border border-border bg-card text-[13px] shadow-sm", className)} {...props}>
      <div className="z-1 border-e border-border bg-card">
        <div className="flex h-9 items-center border-b border-border px-3.5 text-xs text-muted-foreground">Task</div>
        {tasks.map((task) => (
          <div key={task.id} className={cn("flex items-center gap-2 px-3.5 transition-colors", active === task.id && "bg-accent")} style={{ height: row }}>
            {task.owner ? <Avatar name={task.owner} size="xs" className="max-sm:hidden" /> : null}
            <span className="truncate font-medium">{task.name}</span>
          </div>
        ))}
      </div>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${label}, time line`}>
        <div className="relative" style={{ width: days * dayWidth }}>
          <div className="flex h-9 border-b border-border">
            {weeks.map((week) => (
              <span key={week.toISOString()} className="shrink-0 border-s border-border/70 ps-2 text-xs/9 text-muted-foreground tabular-nums first:border-0" style={{ width: dayWidth * 7 }}>
                {short.format(week)}
              </span>
            ))}
          </div>
          <div className="relative" style={{ height: tasks.length * row, backgroundImage: "linear-gradient(to right, var(--border) 1px, transparent 1px)", backgroundSize: `${dayWidth * 7}px 100%` }}>
            <svg aria-hidden className="absolute inset-0 size-full fill-none">
              {links.map((link) => {
                const startX = x(link.from.end) + dayWidth;
                const endX = x(link.to.start);
                const y1 = link.a * row + row / 2;
                const y2 = link.b * row + row / 2;
                const bend = Math.max(startX + 7, Math.min(startX + 10, endX - 7));
                const lit = active === link.from.id || active === link.to.id;
                return <path key={link.id} d={endX > startX + 14 ? `M${startX} ${y1}H${bend}V${y2}H${endX - 3}` : `M${startX} ${y1}h7V${(y1 + y2) / 2}H${endX - 10}V${y2}h7`} strokeWidth="1.5" strokeLinejoin="round" className={cn("transition-colors", lit ? "stroke-brand" : "stroke-foreground/22")} />;
              })}
            </svg>
            {today && x(today) >= 0 && x(today) <= days * dayWidth ? <span aria-hidden className="absolute inset-y-0 w-px bg-destructive/70 before:absolute before:-top-1 before:-start-[3px] before:size-[7px] before:rounded-full before:bg-destructive" style={{ insetInlineStart: x(today) + dayWidth / 2 }} /> : null}
            {tasks.map((task, i) => {
              const color = task.color ?? "var(--chart-1)";
              const progress = task.progress ?? 0;
              return (
                <button
                  key={task.id}
                  type="button"
                  aria-label={`${task.name}, ${short.format(at(task.start))} to ${short.format(at(task.end))}${task.progress === undefined ? "" : `, ${Math.round(progress * 100)}% done`}`}
                  onClick={() => onSelect?.(task.id)}
                  onPointerEnter={() => setActive(task.id)}
                  onPointerLeave={() => setActive(undefined)}
                  onFocus={() => setActive(task.id)}
                  onBlur={() => setActive(undefined)}
                  className="absolute cursor-default overflow-hidden rounded-lg transition-shadow outline-none hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
                  style={{ insetInlineStart: x(task.start) + 1, width: x(task.end) - x(task.start) + dayWidth - 2, top: i * row + 10, height: row - 20, background: `color-mix(in oklab, ${color} 24%, var(--card))` }}
                >
                  <span className="absolute inset-y-0 start-0" style={{ width: `${progress * 100}%`, background: color }} />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
