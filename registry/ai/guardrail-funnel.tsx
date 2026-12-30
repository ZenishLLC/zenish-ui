"use client";
import { type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type GuardrailFunnelProps = Omit<ComponentProps<"div">, keyof GuardrailFunnelData> & GuardrailFunnelData;
type GuardrailFunnelData = { stages: { label: string; count: number }[] };
export function GuardrailFunnel({ stages, className, ...props }: GuardrailFunnelProps) {
  const max = Math.max(1, ...stages.map((s) => s.count));
  return (
    <div
      data-slot="guardrail-funnel"
      className={cn("grid w-full max-w-sm gap-1 text-[13px] tabular-nums", className)}
      {...props}
    >
      {stages.map((s, i) => (
        <div key={s.label} className="flex min-h-11 items-center gap-4">
          <span className="relative flex h-10 min-w-0 flex-1 items-center">
            <span
              aria-hidden
              className="absolute inset-y-0 start-0 rounded-lg bg-brand/12"
              style={{ width: (s.count / max) * 100 + "%" }}
            />
            <span className="relative truncate px-3">{s.label}</span>
          </span>
          <span className="w-12 shrink-0 text-end">
            <span className="block font-medium">{s.count.toLocaleString("en-US")}</span>
            {i > 0 && (
              <span className="block text-xs text-muted-foreground">
                −{(stages[i - 1]!.count - s.count).toLocaleString("en-US")}
              </span>
            )}
          </span>
        </div>
      ))}
    </div>
  );
}
