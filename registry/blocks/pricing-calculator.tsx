"use client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { NumberTicker } from "@/components/ui/number-ticker";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";

export type PricingCalculatorProps = Omit<
  ComponentProps<"section">,
  "heading" | "monthly" | "yearly" | "onSelect" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  monthly?: number;
  yearly?: number;
  onSelect?: (seats: number, total: number, period: "monthly" | "yearly") => void;
  value?: "monthly" | "yearly";
  defaultValue?: "monthly" | "yearly";
  onValueChange?: (next: "monthly" | "yearly") => void;
};
export function PricingCalculator({
  heading = "Estimate your studio plan",
  monthly = 15,
  yearly = 144,
  onSelect,
  value,
  defaultValue = "monthly",
  onValueChange,
  className,
  ...rest
}: PricingCalculatorProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [seats, setSeats] = useState(4);
  const [saved, setSaved] = useState(false);
  const rate = current === "yearly" ? yearly : monthly;
  return (
    <section
      data-slot="pricing-calculator"
      className={cn(
        "mx-auto w-full max-w-6xl px-4 py-20 [overflow-wrap:anywhere] sm:px-6 sm:py-28",
        className,
      )}
      {...rest}
    >
      <h2 className="text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{heading}</h2>
      <div className="mt-8 grid items-center gap-8 rounded-3xl bg-tray p-5 sm:grid-cols-2 sm:p-8">
        <div className="space-y-6">
          <SegmentedControl
            aria-label="Billing period"
            options={[
              { value: "monthly", label: "Monthly" },
              { value: "yearly", label: "Yearly" },
            ]}
            value={current}
            onValueChange={(v) => {
              change(v);
              setSaved(false);
            }}
          />
          <Field label="Editors" description="Reviewers are free.">
            <NumberField
              min={1}
              max={500}
              step={1}
              value={seats}
              onValueChange={(v) => {
                setSeats(v ?? 1);
                setSaved(false);
              }}
            />
          </Field>
        </div>
        <Card className="grid gap-5 p-6">
          <p>
            {seats} × ${rate} per {current === "yearly" ? "year" : "month"}
          </p>
          <output className="text-4xl font-medium">
            <NumberTicker
              value={rate * seats}
              format={{ style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 }}
            />
          </output>
          <Button
            onClick={() => {
              onSelect?.(seats, seats * rate, current);
              setSaved(true);
            }}
          >
            {saved ? "Estimate saved" : "Save estimate"}
          </Button>
        </Card>
      </div>
    </section>
  );
}
