"use client";
import { type ComponentProps } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type CostBreakdownProps = Omit<ComponentProps<"div">, keyof CostBreakdownData> & CostBreakdownData;
type CostBreakdownData = { items: { label: string; amount: number }[]; currency?: string };
export function CostBreakdown({ items, currency = "USD", className, ...props }: CostBreakdownProps) {
  const sum = items.reduce((n, i) => n + i.amount, 0),
    money = new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 4 });
  return (
    <Card
      data-slot="cost-breakdown"
      className={cn(
        "w-full max-w-md min-w-0 p-(--pad) text-sm tabular-nums wrap-anywhere",
        className,
      )}
      {...props}
    >
      <div className="mb-1 border-b pb-4 text-[13px] text-muted-foreground">
        Run cost<div className="mt-1 text-2xl font-medium tracking-tight text-foreground">{money.format(sum)}</div>
      </div>
      {items.map((i) => (
        <div key={i.label} className="grid grid-cols-[1fr_1fr_4rem] items-center gap-3 py-2.5 last:pb-0">
          <span>{i.label}</span>
          <span className="h-1.5 rounded-full bg-tray">
            <span
              className="block h-full rounded-full bg-brand"
              style={{ width: (sum ? (100 * i.amount) / sum : 0) + "%" }}
            />
          </span>
          <span className="text-end text-[13px]">{money.format(i.amount)}</span>
        </div>
      ))}
    </Card>
  );
}
