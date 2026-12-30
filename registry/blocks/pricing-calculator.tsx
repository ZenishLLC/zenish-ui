"use client";

import { type ComponentProps, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { NumberTicker } from "@/components/ui/number-ticker";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

type Period = "monthly" | "yearly";

export type PricingCalculatorProps = Omit<ComponentProps<"section">, "title" | "onSelect" | "defaultValue"> & {
  title?: string;
  description?: string;
  /** Price of one seat for a month. */
  monthly?: number;
  /** Price of one seat for a year. */
  yearly?: number;
  defaultSeats?: number;
  value?: Period;
  defaultValue?: Period;
  onValueChange?: (next: Period) => void;
  /** Adds a button that hands over the chosen plan. */
  onSelect?: (seats: number, total: number, period: Period) => void;
};

const usd = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: Number.isInteger(value) ? 0 : 2 });

export function PricingCalculator({
  title = "What will it cost?",
  description = "Pay for the people who edit. Anyone who only reads or comments is free.",
  monthly = 15,
  yearly = 144,
  defaultSeats = 4,
  value,
  defaultValue = "monthly",
  onValueChange,
  onSelect,
  className,
  ...props
}: PricingCalculatorProps) {
  const [period, setPeriod] = useAgentValue<Period>(value, defaultValue, onValueChange);
  const [seats, setSeats] = useState(defaultSeats);
  const billedYearly = period === "yearly";
  const total = seats * (billedYearly ? yearly : monthly);
  const saving = seats * (monthly * 12 - yearly);
  const lines = [
    [`${seats} ${seats === 1 ? "editor" : "editors"} at ${usd(billedYearly ? yearly : monthly)}`, usd(total)],
    ["Readers and commenters", "Free"],
    [billedYearly ? "Saved by paying yearly" : "Pay yearly instead and save", `${usd(saving)} a year`],
  ];

  return (
    <section
      data-slot="pricing-calculator"
      className={cn("mx-auto grid w-full max-w-6xl gap-x-16 gap-y-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-2", className)}
      {...props}
    >
      <div>
        <h2 className="text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{title}</h2>
        <p className="mt-4 max-w-sm text-base/7 text-pretty text-muted-foreground">{description}</p>
        <div className="mt-10 grid max-w-sm gap-6">
          <Field label="Editors">
            <NumberField min={1} max={500} value={seats} onValueChange={(next) => setSeats(next ?? 1)} />
          </Field>
          <SegmentedControl
            aria-label="Billing period"
            options={[
              { value: "monthly", label: "Monthly" },
              { value: "yearly", label: "Yearly" },
            ]}
            value={period}
            onValueChange={(next) => setPeriod(next as Period)}
          />
        </div>
      </div>
      <div className="flex flex-col">
        <output className="flex flex-wrap items-baseline gap-x-3 border-b border-foreground pb-6">
          <NumberTicker
            className="text-6xl font-medium tracking-[-0.05em] sm:text-8xl"
            value={total}
            format={{ style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 }}
          />
          <span className="text-base text-muted-foreground">{billedYearly ? "a year" : "a month"}</span>
        </output>
        <dl className="text-sm">
          {lines.map(([term, detail], i) => (
            <div key={i} className="flex justify-between gap-6 border-b border-border py-3.5">
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="shrink-0 tabular-nums">{detail}</dd>
            </div>
          ))}
        </dl>
        {onSelect ? (
          <Button size="lg" className="mt-8 self-start" onClick={() => onSelect(seats, total, period)}>
            Continue with this plan
          </Button>
        ) : null}
      </div>
    </section>
  );
}
