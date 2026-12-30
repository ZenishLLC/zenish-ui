"use client";
import { type ComponentProps } from "react";
import { Tooltip } from "@/components/ui/tooltip";
import { useAgentValue } from "@/hooks/use-agent-value";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type TraceWaterfallProps = Omit<ComponentProps<"div">, keyof TraceWaterfallData> & TraceWaterfallData;
type TraceWaterfallData = {
  spans: { id: string; label: string; start: number; duration: number; lane?: string }[];
  unit?: string;
  layout?: "waterfall" | "stack" | "lanes";
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
};
export function TraceWaterfall({
  spans,
  unit = "ms",
  layout = "waterfall",
  value,
  defaultValue = spans[0]?.id ?? "",
  onValueChange,
  className,
  ...props
}: TraceWaterfallProps) {
  const [chosen, set] = useAgentValue(value, defaultValue, onValueChange);
  const active = spans.find((s) => s.id === chosen);
  const end = Math.max(1, ...spans.map((s) => s.start + s.duration));
  const track = (s: (typeof spans)[number]) => s.lane ?? s.id;
  const rows = Array.from(new Set(spans.map(track)));
  return (
    <Card
      data-slot="trace-waterfall"
      className={cn("w-full max-w-md p-(--pad) text-sm tabular-nums wrap-anywhere", className)}
      {...props}
    >
      <div className="relative mb-3 h-4 text-xs text-muted-foreground">
        {[0, 0.25, 0.5, 0.75, 1].map((p) => (
          <span
            key={p}
            style={{ insetInlineStart: p * 100 + "%" }}
            className={cn("absolute whitespace-nowrap", p === 1 ? "-translate-x-full rtl:translate-x-full" : p > 0 && "-translate-x-1/2 rtl:translate-x-1/2")}
          >
            {+(p * end).toFixed(2)}
            {p === 1 ? " " + unit : ""}
          </span>
        ))}
      </div>
      <div className={cn("relative grid", layout === "stack" ? "gap-1" : "gap-2")}>
        {[0, 25, 50, 75, 100].map((p) => (
          <span key={p} className="absolute inset-y-0 border-s border-dashed" style={{ insetInlineStart: p + "%" }} />
        ))}
        {rows.map((row) => (
          <div key={row} className={cn("relative h-8", layout === "lanes" && "mt-6")}>
            {layout === "lanes" && (
              <span className="absolute bottom-full -ms-px w-[calc(100%+2px)] bg-card pb-1 text-[13px] font-medium">{row}</span>
            )}
            {spans
              .filter((s) => track(s) === row)
              .map((s) => (
                <Tooltip key={s.id} content={s.label + ", " + s.duration + " " + unit}>
                  <button
                    type="button"
                    aria-pressed={chosen === s.id}
                    aria-label={layout === "lanes" ? row + " " + s.label : s.label}
                    onClick={() => set(s.id)}
                    style={{ insetInlineStart: (s.start / end) * 100 + "%", width: (s.duration / end) * 100 + "%" }}
                    className={cn(
                      "absolute h-full min-w-px truncate rounded-md border-e-2 border-card text-start text-xs transition-colors hover:brightness-95 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-ring",
                      layout === "waterfall" && !s.lane && "@container/bar overflow-visible",
                      chosen === s.id
                        ? "bg-[color-mix(in_oklab,var(--brand)_17%,var(--card))] font-medium text-foreground before:absolute before:inset-y-0 before:start-0 before:w-1 before:rounded-s-md before:bg-brand"
                        : "bg-[color-mix(in_oklab,var(--foreground)_8%,var(--card))] text-foreground",
                    )}
                  >
                    <span className={cn(
                      "block truncate px-2",
                      layout === "waterfall" && !s.lane && [
                        "@max-[4rem]/bar:absolute @max-[4rem]/bar:top-1/2 @max-[4rem]/bar:max-w-24 @max-[4rem]/bar:-translate-y-1/2 @max-[4rem]/bar:bg-card",
                        s.start / end < 0.5 ? "@max-[4rem]/bar:start-full" : "@max-[4rem]/bar:end-full",
                      ],
                    )}>
                      {s.label}
                    </span>
                  </button>
                </Tooltip>
              ))}
          </div>
        ))}
      </div>
      {active && (
        <div role="status" className="mt-5 flex items-center justify-between gap-2 border-t pt-4 text-[13px]">
          <span>
            {layout === "lanes" && <span className="me-2 text-muted-foreground">{active.lane}</span>}
            {active.label}
          </span>
          <span className="shrink-0 font-medium">
            <span className="me-1.5 font-normal text-muted-foreground">Duration</span>
            {active.duration} {unit}
          </span>
        </div>
      )}
    </Card>
  );
}
