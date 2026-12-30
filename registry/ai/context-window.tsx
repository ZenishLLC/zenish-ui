"use client";
import { type ComponentProps } from "react";
import { ContextMeter } from "@/components/ai/context-meter";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
const colors = ["bg-primary", "bg-brand", "bg-brand/50", "bg-foreground/35"];
export type ContextWindowProps = Omit<ComponentProps<"div">, keyof ContextWindowData> & ContextWindowData;
type ContextWindowData = { sections: { label: string; tokens: number }[]; limit: number };
export function ContextWindow({ sections, limit, className, ...props }: ContextWindowProps) {
  const used = sections.reduce((sum, s) => sum + s.tokens, 0);
  return (
    <Card
      data-slot="context-window"
      className={cn(
        "w-full max-w-md min-w-0 p-(--pad) text-sm tabular-nums wrap-anywhere",
        className,
      )}
      {...props}
    >
      <ContextMeter used={used} limit={limit} />
      <div aria-hidden className="mt-5 mb-3 flex h-2.5 gap-0.5 overflow-hidden rounded-md bg-foreground/5">
        {sections.map((s, i) => (
          <span
            key={s.label}
            className={colors[i % colors.length]}
            style={{ width: (s.tokens / Math.max(limit, used, 1)) * 100 + "%" }}
          />
        ))}
      </div>
      {sections.map((s, i) => (
        <div key={s.label} className="flex items-center gap-2.5 py-2.5 last:pb-0 not-last:border-b">
          <span className={cn("size-2 rounded-xs", colors[i % colors.length])} />
          {s.label}
          <span className="ms-auto text-[13px] tabular-nums">{s.tokens.toLocaleString("en-US")}</span>
        </div>
      ))}
    </Card>
  );
}
