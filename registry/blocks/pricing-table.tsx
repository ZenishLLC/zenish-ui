"use client";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";

export type PricingTableProps = Omit<
  ComponentProps<"section">,
  "heading" | "plans" | "onSelect" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  plans?: { name: string; monthly: number; yearly: number; features: string[] }[];
  onSelect?: (name: string, period: "monthly" | "yearly") => void;
  value?: "monthly" | "yearly";
  defaultValue?: "monthly" | "yearly";
  onValueChange?: (next: "monthly" | "yearly") => void;
};
export function PricingTable({
  heading = "Plans for every print room",
  plans = [
    { name: "Solo", monthly: 12, yearly: 120, features: ["One editor", "5 active jobs", "Email proofs"] },
    { name: "Studio", monthly: 36, yearly: 360, features: ["Five editors", "Unlimited jobs", "Press scheduling"] },
    {
      name: "Bindery",
      monthly: 96,
      yearly: 960,
      features: ["20 editors", "Multiple locations", "Priority support"],
    },
  ],
  onSelect,
  value,
  defaultValue = "monthly",
  onValueChange,
  className,
  ...rest
}: PricingTableProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [selected, setSelected] = useState("");
  return (
    <section data-slot="pricing-table" className={cn("mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28", className)} {...rest}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="max-w-lg text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{heading}</h2>
        <SegmentedControl
          aria-label="Billing period"
          options={[
            { value: "monthly", label: "Monthly" },
            { value: "yearly", label: "Yearly" },
          ]}
          value={current}
          onValueChange={(next) => {
            change(next);
            setSelected("");
          }}
        />
      </div>
      <div className="mt-12 grid gap-1.5 rounded-3xl bg-tray p-1.5 ring-1 ring-border/60 ring-inset md:grid-cols-3">
        {plans.map((plan, i) => {
          const featured = i === 1;
          return (
            <article key={plan.name} className={cn("flex flex-col rounded-[calc(var(--radius-3xl)-6px)] p-7", featured && "bg-card shadow-md ring-1 ring-border")}>
              <h3 className="font-medium">{plan.name}</h3>
              <p className="mt-5 flex items-baseline gap-1.5">
                <span className="text-5xl font-medium tracking-[-0.04em] tabular-nums">${plan[current]}</span>
                <span className="text-muted-foreground">a {current === "yearly" ? "year" : "month"}</span>
              </p>
              <ul className="mt-8 mb-8 grow divide-y divide-border border-y border-border">
                {plan.features.map((feature) => (
                  <li key={feature} className="py-2.5">{feature}</li>
                ))}
              </ul>
              <Button
                size="lg"
                variant={featured ? "primary" : "outline"}
                onClick={() => {
                  setSelected(plan.name);
                  onSelect?.(plan.name, current);
                }}
              >
                Choose {plan.name}
              </Button>
            </article>
          );
        })}
      </div>
      <p role="status" className="mt-5 min-h-5 text-[13px] text-muted-foreground">
        {selected ? `${selected} selected, billed ${current}.` : ""}
      </p>
    </section>
  );
}
