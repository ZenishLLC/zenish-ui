"use client";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";
const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
export type CheckoutProps = Omit<
  ComponentProps<"section">,
  "heading" | "items" | "delivery" | "onSubmit" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  items?: { id: string; name: string; cents: number; quantity: number }[];
  delivery?: [string, number][];
  onSubmit?: (data: FormData, totalCents: number) => void | Promise<void>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};
export function Checkout({
  heading = "Checkout",
  items = [
    { id: "estuary", name: "Estuary, issue 8", cents: 2400, quantity: 1 },
    { id: "atlas", name: "Pocket atlas", cents: 1250, quantity: 2 },
  ],
  delivery = [
    ["Ground", 600],
    ["Express", 1400],
  ],
  onSubmit,
  value,
  defaultValue = delivery[0]?.[0] ?? "",
  onValueChange,
  className,
  ...rest
}: CheckoutProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const method = delivery.find(([label]) => label === current);
  const shipping = method?.[1] ?? 0;
  const total = items.reduce((n, p) => n + p.cents * p.quantity, shipping);
  return (
    <section
      data-slot="checkout"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-4xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      {done ? (
        <div className="mt-7" role="status">
          <Alert tone="success" title="Order placed" />
        </div>
      ) : (
        <form
          className="mt-8 grid items-start gap-8 md:grid-cols-2"
          noValidate
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            const data = new FormData(e.currentTarget);
            const issues: Record<string, string> = {};
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email"))))
              issues.email = "Enter a complete email address.";
            if (!String(data.get("address")).trim()) issues.address = "Enter a full delivery address.";
            setErrors(issues);
            if (Object.keys(issues).length) return;
            setBusy(true);
            try {
              await onSubmit?.(data, total);
              setDone(true);
            } catch {
              setErrors({ order: "Order failed. Review the details and try again." });
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className="grid gap-5">
            <Field label="Billing email" error={errors.email}>
              <Input name="email" type="email" autoComplete="email" required />
            </Field>
            <Field
              label="Delivery address"
              description="Include city, postal code and country."
              error={errors.address}
            >
              <Textarea autoComplete="street-address" name="address" required />
            </Field>
            <RadioGroup
              name="delivery"
              aria-label="Delivery method"
              variant="cards"
              value={current}
              onValueChange={change}
              options={delivery.map(([label, price]) => ({ label, value: label, trailing: usd(price) }))}
            />
          </div>
          <Card className="p-6">
            <h3 className="font-medium">Pay by invoice · Net 30</h3>
            <dl className="my-7 divide-y">
              {items.map((p) => (
                <div className="flex justify-between gap-4 py-4" key={p.id}>
                  <dt>
                    {p.name} × {p.quantity}
                  </dt>
                  <dd className="tabular-nums">{usd(p.cents * p.quantity)}</dd>
                </div>
              ))}
              <div className="flex justify-between py-4">
                <dt>Shipping</dt>
                <dd>{usd(shipping)}</dd>
              </div>
              <div className="flex justify-between pt-5 text-lg font-medium">
                <dt>Total</dt>
                <dd className="tabular-nums">{usd(total)}</dd>
              </div>
            </dl>
            {errors.order && <p role="alert">{errors.order}</p>}
            <Button className="w-full" size="lg" type="submit" loading={busy} disabled={!items.length || !method}>
              Place order
            </Button>
          </Card>
        </form>
      )}
    </section>
  );
}
