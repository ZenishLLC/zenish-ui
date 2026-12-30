"use client";
import { type ComponentProps } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type GuardrailFunnelProps = Omit<ComponentProps<"div">, keyof GuardrailFunnelData> & GuardrailFunnelData;
type GuardrailFunnelData = { stages: { label: string; count: number }[] };
export function GuardrailFunnel({ stages, className, ...props }: GuardrailFunnelProps) {
  const max = Math.max(1, ...stages.map((s) => s.count));
  return (
    <Card
      data-slot="guardrail-funnel"
      className={cn("w-full max-w-md min-w-0 gap-2 p-(--pad) text-sm tabular-nums wrap-anywhere", className)}
      {...props}
    >
      {stages.map((s, i) => (
        <div key={s.label} className="flex min-h-11 items-center gap-4">
          <span className="relative flex h-11 min-w-0 flex-1 items-center">
            <span
              aria-hidden
              className="absolute inset-y-0 start-0 rounded-lg bg-brand/13"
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
    </Card>
  );
}
