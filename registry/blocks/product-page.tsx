"use client";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { RadioGroup } from "@/components/ui/radio-group";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";
const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
export type ProductPageProps = Omit<
  ComponentProps<"section">,
  "heading" | "description" | "editions" | "onAdd" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  description?: string;
  editions?: [string, number][];
  onAdd?: (edition: string, quantity: number) => void;
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};
export function ProductPage({
  heading = "The pocket atlas",
  description = "A hand-bound collection of twelve coastal maps. Printed on uncoated paper and stitched with linen thread.",
  editions = [
    ["Paper cover", 1250],
    ["Cloth cover", 2200],
  ],
  onAdd,
  value,
  defaultValue = editions[0]?.[0] ?? "",
  onValueChange,
  className,
  ...rest
}: ProductPageProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const edition = editions.find(([name]) => name === current);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  return (
    <section
      data-slot="product-page"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-5xl grid gap-10 md:grid-cols-2 items-center",
        className,
      )}
      {...rest}
    >
      <div className="grid place-items-center rounded-3xl bg-tray p-12 sm:p-20">
        <div className="-rotate-6 rounded-sm border-s-4 bg-card p-2 shadow-xl">
          <svg aria-hidden viewBox="0 0 200 240" className="w-full" stroke="currentColor" fill="none">
            <path d="M16 15h168v210H16z" />
            {Array.from({ length: 18 }, (_, i) => (
              <ellipse
                key={i}
                cx="100"
                cy="120"
                rx={74 - i * 2}
                ry={80 - i * 4}
                transform={`rotate(${i * 6} 100 120)`}
              />
            ))}
          </svg>
        </div>
      </div>
      <div>
        <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
        <p className="mt-3 max-w-lg text-pretty leading-6 text-muted-foreground">{description}</p>
        <div className="mt-7 grid gap-5">
          <RadioGroup
            aria-label="Edition"
            variant="cards"
            options={editions.map(([label, cents]) => ({ value: label, label, trailing: usd(cents) }))}
            value={current}
            onValueChange={(v) => {
              change(v);
              setAdded(false);
            }}
          />
          <Field label="Copies">
            <NumberField
              value={quantity}
              min={1}
              max={50}
              onValueChange={(v) => {
                setQuantity(v ?? 1);
                setAdded(false);
              }}
            />
          </Field>
          <Button
            size="lg"
            disabled={!edition}
            onClick={() => {
              onAdd?.(current, quantity);
              setAdded(true);
            }}
          >
            Add to cart · {usd((edition?.[1] ?? 0) * quantity)}
          </Button>
          {added && <p role="status">Added {quantity} to your cart.</p>}
        </div>
      </div>
    </section>
  );
}
