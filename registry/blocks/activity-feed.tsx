"use client";
import { Button } from "@/components/ui/button";
import { Timeline } from "@/components/ui/timeline";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type ActivityFeedProps = Omit<
  ComponentProps<"section">,
  "heading" | "events" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  events?: [string, string, string][];
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};
export function ActivityFeed({
  heading = "Studio activity",
  events = [
    ["Lea Ford", "approved the Estuary cover", "11:42"],
    ["Mio Reed", "uploaded the revised map", "10:15"],
    ["Sana Bell", "booked the press for Friday", "09:18"],
    ["Lea Ford", "opened a new print run", "08:45"],
  ],
  value,
  defaultValue = "Everyone",
  onValueChange,
  className,
  ...rest
}: ActivityFeedProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <section
      data-slot="activity-feed"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-2xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <div className="my-7 flex flex-wrap gap-2">
        {["Everyone", ...new Set(events.map(([name]) => name))].map((n) => (
          <Button
            key={n}
            variant={current === n ? "secondary" : "ghost"}
            aria-pressed={current === n}
            onClick={() => change(n)}
          >
            {n}
          </Button>
        ))}
      </div>
      <Timeline
        events={events
          .filter(([name]) => current === "Everyone" || current === name)
          .map(([name, action, time], i) => ({
            id: String(i),
            title: (
              <>
                <span className="font-medium">{name}</span> {action}
              </>
            ),
            time,
          }))}
      />
    </section>
  );
}
