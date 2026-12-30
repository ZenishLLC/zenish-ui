"use client";
import { type ComponentProps } from "react";
import { Tooltip } from "@/components/ui/tooltip";
import { useAgentValue } from "@/hooks/use-agent-value";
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
    <div
      data-slot="trace-waterfall"
      className={cn("w-full max-w-sm text-sm tabular-nums wrap-anywhere", className)}
      {...props}
    >
      <div className="mb-3 flex justify-between font-mono text-[11px] text-muted-foreground">
        {[0, 0.25, 0.5, 0.75, 1].map((p) => (
          <span key={p}>
            {+(p * end).toFixed(2)}
            {p === 1 ? unit : ""}
          </span>
        ))}
      </div>
      <div className={cn("relative grid", layout === "stack" ? "gap-px" : "gap-2")}>
        {[0, 25, 50, 75, 100].map((p) => (
          <span key={p} className="absolute inset-y-0 border-s border-dashed" style={{ insetInlineStart: p + "%" }} />
        ))}
        {rows.map((row) => (
          <div key={row} className={cn("relative h-7", layout === "lanes" && "mt-5")}>
            {layout === "lanes" && (
              <span className="absolute bottom-full bg-background text-xs font-medium">{row}</span>
            )}
            {spans
              .filter((s) => track(s) === row)
              .map((s) => (
                <Tooltip key={s.id} content={s.label + " · " + s.duration + unit}>
                  <button
                    type="button"
                    aria-pressed={chosen === s.id}
                    aria-label={layout === "lanes" ? row + " " + s.label : s.label}
                    onClick={() => set(s.id)}
                    style={{ insetInlineStart: (s.start / end) * 100 + "%", width: (s.duration / end) * 100 + "%" }}
                    className={cn(
                      "absolute h-full min-w-px truncate rounded-sm text-start text-xs font-medium transition-colors hover:ring-1 hover:ring-brand",
                      chosen === s.id
                        ? "bg-brand text-brand-foreground"
                        : "bg-secondary text-foreground ring-1 ring-border ring-inset",
                    )}
                  >
                    <span className="px-2">{s.label}</span>
                  </button>
                </Tooltip>
              ))}
          </div>
        ))}
      </div>
      {active && (
        <div className="mt-4 flex items-center justify-between gap-2 border-t pt-3 text-[13px]">
          <span>
            {layout === "lanes" && active.lane + " · "}
            {active.label}
          </span>
          <span className="font-mono text-xs">
            {active.duration} {unit}
          </span>
        </div>
      )}
    </div>
  );
}
