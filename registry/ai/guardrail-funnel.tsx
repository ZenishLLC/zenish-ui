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
        <div key={s.label} className="relative flex min-h-11 items-center justify-between gap-2 px-3">
          <span
            aria-hidden
            className="absolute inset-y-0 start-0 rounded-md bg-brand/10"
            style={{ width: (s.count / max) * 100 + "%" }}
          />
          <span className="relative">{s.label}</span>
          <span className="relative font-medium">
            {i > 0 && <span className="me-3 text-xs font-normal">−{stages[i - 1]!.count - s.count}</span>}
            {s.count.toLocaleString("en-US")}
          </span>
        </div>
      ))}
    </div>
  );
}
