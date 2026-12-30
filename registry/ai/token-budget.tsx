"use client";
import { type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type TokenBudgetProps = Omit<ComponentProps<"div">, keyof TokenBudgetData> & TokenBudgetData;
type TokenBudgetData = { input: number; output: number; limit: number };
export function TokenBudget({ input, output, limit, className, ...props }: TokenBudgetProps) {
  const left = limit - input - output,
    max = Math.max(1, limit, input + output);
  return (
    <div data-slot="token-budget" className={cn("w-full max-w-xs text-xs tabular-nums", className)} {...props}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xl font-medium tracking-tight">{Math.abs(left).toLocaleString("en-US")}</span>
        <span className={left < 0 ? "text-destructive" : "text-muted-foreground"}>
          {left < 0 ? "tokens over budget" : "tokens left"}
        </span>
      </div>
      <div className="my-3 flex h-2 overflow-hidden rounded-full bg-foreground/10">
        <span className="bg-primary" style={{ width: (input / max) * 100 + "%" }} />
        <span className="bg-brand" style={{ width: (output / max) * 100 + "%" }} />
      </div>
      <div className="flex justify-between">
        <span>Input · {input.toLocaleString("en-US")}</span>
        <span>Output · {output.toLocaleString("en-US")}</span>
      </div>
    </div>
  );
}
