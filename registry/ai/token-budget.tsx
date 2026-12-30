"use client";
import { type ComponentProps } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type TokenBudgetProps = Omit<ComponentProps<"div">, keyof TokenBudgetData> & TokenBudgetData;
type TokenBudgetData = { input: number; output: number; limit: number };
export function TokenBudget({ input, output, limit, className, ...props }: TokenBudgetProps) {
  const left = limit - input - output,
    max = Math.max(1, limit, input + output);
  return (
    <Card data-slot="token-budget" className={cn("w-full max-w-md min-w-0 p-(--pad) text-sm tabular-nums wrap-anywhere", className)} {...props}>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-medium tracking-tight">{Math.abs(left).toLocaleString("en-US")}</span>
        <span className={left < 0 ? "text-destructive" : "text-muted-foreground"}>
          {left < 0 ? "tokens over budget" : "tokens left"}
        </span>
      </div>
      <div className="my-5 flex h-2.5 overflow-hidden rounded-full bg-foreground/10">
        <span className="bg-primary" style={{ width: (input / max) * 100 + "%" }} />
        <span className="bg-brand" style={{ width: (output / max) * 100 + "%" }} />
      </div>
      <div className="grid grid-cols-[1fr_auto] gap-y-3 text-[13px]">
        <span className="flex items-center gap-2"><span className="size-2 rounded-xs bg-primary" />Input</span>
        <span className="text-end">{input.toLocaleString("en-US")}</span>
        <span className="flex items-center gap-2"><span className="size-2 rounded-xs bg-brand" />Output</span>
        <span className="text-end">{output.toLocaleString("en-US")}</span>
      </div>
    </Card>
  );
}
