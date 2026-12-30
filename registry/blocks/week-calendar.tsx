"use client";
import { Button } from "@/components/ui/button";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { type ComponentProps } from "react";
import { addDays, isoDay } from "@/lib/date";
export type WeekCalendarProps = Omit<
  ComponentProps<"section">,
  "heading" | "events" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  events?: [string, string, string][];
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (next: Date) => void;
};
export function WeekCalendar({
  heading = "Press schedule",
  events = [
    ["2027-05-10", "09:00", "Trim covers"],
    ["2027-05-11", "10:30", "Run proof"],
    ["2027-05-11", "13:00", "Client review"],
    ["2027-05-13", "14:00", "Bind maps"],
    ["2027-05-14", "16:00", "Ship books"],
  ],
  value,
  defaultValue = new Date(2027, 4, 10),
  onValueChange,
  className,
  ...rest
}: WeekCalendarProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <section
      data-slot="week-calendar"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-7xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <div className="my-6 flex items-center justify-between">
        <p aria-live="polite">{current.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Previous week"
            onClick={() => change(addDays(current, -7))}
          >
            <ChevronLeftIcon className="rtl:-scale-x-100" />
          </Button>
          <Button variant="outline" size="icon" aria-label="Next week" onClick={() => change(addDays(current, 7))}>
            <ChevronRightIcon className="rtl:-scale-x-100" />
          </Button>
        </div>
      </div>
      <div className="grid gap-px overflow-hidden rounded-2xl border bg-border lg:grid-cols-7">
        {Array.from({ length: 7 }, (_, i) => {
          const day = addDays(current, i);
          const jobs = events.filter(([date]) => date === isoDay(day));
          return (
            <div key={i} className="grid gap-2 bg-card p-3 lg:min-h-60 lg:content-start">
              <h3 className="font-medium">
                {day.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" })}
              </h3>
              {jobs.map(([, time, title]) => (
                <div key={time + title} className="rounded-lg bg-tray p-2">
                  <p className="text-xs text-muted-foreground tabular-nums">{time}</p>
                  {title}
                </div>
              ))}
              {!jobs.length && <span className="text-xs text-muted-foreground">Open</span>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
