"use client";
import { type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type CostBreakdownProps = Omit<ComponentProps<"div">, keyof CostBreakdownData> & CostBreakdownData;
type CostBreakdownData = { items: { label: string; amount: number }[]; currency?: string };
export function CostBreakdown({ items, currency = "USD", className, ...props }: CostBreakdownProps) {
  const sum = items.reduce((n, i) => n + i.amount, 0),
    money = new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 4 });
  return (
    <div
      data-slot="cost-breakdown"
      className={cn(
        "w-full max-w-sm min-w-0 rounded-2xl border bg-card p-4 text-sm shadow-sm wrap-anywhere tabular-nums",
        className,
      )}
      {...props}
    >
      <div className="mb-4 text-xs text-muted-foreground">
        Run cost<div className="mt-1 text-2xl font-medium tracking-tight text-foreground">{money.format(sum)}</div>
      </div>
      {items.map((i) => (
        <div key={i.label} className="grid grid-cols-[1fr_1fr_auto] items-center gap-3 py-1.5">
          <span>{i.label}</span>
          <span className="h-1.5 rounded-full bg-tray">
            <span
              className="block h-full rounded-full bg-control"
              style={{ width: (sum ? (100 * i.amount) / sum : 0) + "%" }}
            />
          </span>
          <span>{money.format(i.amount)}</span>
        </div>
      ))}
    </div>
  );
}
