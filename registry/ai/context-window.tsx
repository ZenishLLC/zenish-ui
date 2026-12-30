"use client";
import { type ComponentProps } from "react";
import { ContextMeter } from "@/components/ai/context-meter";
import { cn } from "@/lib/utils";
const colors = ["bg-primary", "bg-brand", "bg-brand/50", "bg-foreground/35"];
export type ContextWindowProps = Omit<ComponentProps<"div">, keyof ContextWindowData> & ContextWindowData;
type ContextWindowData = { sections: { label: string; tokens: number }[]; limit: number };
export function ContextWindow({ sections, limit, className, ...props }: ContextWindowProps) {
  const used = sections.reduce((sum, s) => sum + s.tokens, 0);
  return (
    <div
      data-slot="context-window"
      className={cn(
        "w-full max-w-sm min-w-0 rounded-2xl border bg-card p-4 text-sm shadow-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <ContextMeter used={used} limit={limit} />
      <div aria-hidden className="my-4 flex h-4 gap-0.5 overflow-hidden rounded-md bg-foreground/5">
        {sections.map((s, i) => (
          <span
            key={s.label}
            className={colors[i % colors.length]}
            style={{ width: (s.tokens / Math.max(limit, used, 1)) * 100 + "%" }}
          />
        ))}
      </div>
      {sections.map((s, i) => (
        <div key={s.label} className="flex items-center gap-2 py-1 text-[13px]">
          <span className={cn("size-2 rounded-sm", colors[i % colors.length])} />
          {s.label}
          <span className="ms-auto tabular-nums">{s.tokens.toLocaleString("en-US")}</span>
        </div>
      ))}
    </div>
  );
}
