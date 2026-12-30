"use client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { CheckIcon } from "lucide-react";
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
    <section
      data-slot="pricing-table"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-6xl",
        className,
      )}
      {...rest}
    >
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
        <SegmentedControl
          aria-label="Billing period"
          options={[
            { value: "monthly", label: "Monthly" },
            { value: "yearly", label: "Yearly" },
          ]}
          value={current}
          onValueChange={(v) => {
            change(v);
            setSelected("");
          }}
        />
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {plans.map((p, i) => (
          <Card key={p.name} className={cn("flex flex-col gap-7 p-6", i === 1 && "ring-2 ring-brand")}>
            <h3 className="text-lg font-medium">{p.name}</h3>
            <p>
              <span className="text-4xl font-medium tracking-tight tabular-nums">${p[current]}</span> /{" "}
              {current === "yearly" ? "year" : "month"}
            </p>
            <ul className="grow space-y-3">
              {p.features.map((f) => (
                <li className="flex gap-2" key={f}>
                  <CheckIcon className="size-4" />
                  {f}
                </li>
              ))}
            </ul>
            <Button
              variant={i === 1 ? "primary" : "outline"}
              onClick={() => {
                setSelected(p.name);
                onSelect?.(p.name, current);
              }}
            >
              Choose {p.name}
            </Button>
          </Card>
        ))}
      </div>
      <p role="status" className="mt-5">
        {selected && selected + " selected · " + current}
      </p>
    </section>
  );
}
