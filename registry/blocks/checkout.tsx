"use client";

import { CheckCircle2Icon, CreditCardIcon, LockIcon, TagIcon, TruckIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Textarea } from "@/components/ui/textarea";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export type CheckoutItem = { id: string; name: string; variant?: string; cents: number; quantity: number };

export type CheckoutProps = Omit<
  ComponentProps<"section">,
  "heading" | "items" | "delivery" | "onSubmit" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  items?: CheckoutItem[];
  delivery?: [string, number][];
  onSubmit?: (data: FormData, totalCents: number) => void | Promise<void>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};

const defaultItems: CheckoutItem[] = [
  { id: "kettle", name: "Gooseneck stovetop kettle", variant: "0.9 L · Matte Graphite", cents: 11800, quantity: 1 },
  { id: "board", name: "End-grain white oak board", variant: "40 cm · Oiled oak", cents: 7400, quantity: 1 },
  { id: "apron", name: "Washed flax work apron", variant: "240 gsm · Slate", cents: 5400, quantity: 1 },
];

export function Checkout({
  heading = "Checkout",
  items = defaultItems,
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
  const [paymentMode, setPaymentMode] = useState<"card" | "invoice">("card");
  const [promo, setPromo] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const method = delivery.find(([label]) => label === current);
  const subtotal = items.reduce((sum, item) => sum + item.cents * item.quantity, 0);
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const shipping = method?.[1] ?? 0;
  const total = subtotal - discount + shipping;

  return (
    <section
      data-slot="checkout"
      className={cn("mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">Marlow Kitchen · Encrypted demo checkout</p>
        </div>
        <Badge tone="outline">
          <LockIcon className="size-3" aria-hidden /> Demo only, nothing is charged
        </Badge>
      </header>

      {done ? (
        <Card className="p-6" role="status">
          <Alert tone="success" icon={<CheckCircle2Icon />} title="Order #MK-4892 confirmed">
            Total {usd(total)} via {current} delivery. A confirmation summary has been generated locally.
          </Alert>
          <div className="mt-4">
            <Button variant="outline" size="sm" onClick={() => setDone(false)}>
              Start another order
            </Button>
          </div>
        </Card>
      ) : (
        <form
          className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_23rem]"
          noValidate
          onSubmit={async (event) => {
            event.preventDefault();
            if (busy) return;
            const data = new FormData(event.currentTarget);
            const issues: Record<string, string> = {};
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email") ?? "").trim()))
              issues.email = "Enter a complete email address.";
            if (!String(data.get("address") ?? "").trim())
              issues.address = "Enter a full delivery address.";
            setErrors(issues);
            if (Object.keys(issues).length) return;
            setBusy(true);
            try {
              await onSubmit?.(data, total);
              setDone(true);
            } catch {
              setErrors({ order: "Order could not be completed. Review your details and try again." });
            } finally {
              setBusy(false);
            }
          }}
        >
          {/* Left sections */}
          <div className="flex flex-col gap-5">
            {/* 1. Contact */}
            <Card>
              <CardHeader>
                <CardTitle>1. Contact information</CardTitle>
                <CardDescription>Receipts and carrier tracking updates go here.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <Field label="Billing email" error={errors.email}>
                  <Input name="email" type="email" autoComplete="email" placeholder="lea@example.com" required />
                </Field>
                <Field label="Full name">
                  <Input name="name" type="text" autoComplete="name" placeholder="Lea Ford" />
                </Field>
              </CardContent>
            </Card>

            {/* 2. Delivery address */}
            <Card>
              <CardHeader>
                <CardTitle>2. Delivery address</CardTitle>
                <CardDescription>Include street, city, state or province and postal code.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <Field label="Delivery address" error={errors.address}>
                  <Textarea
                    rows={2}
                    autoComplete="street-address"
                    name="address"
                    placeholder="3 Mill St, Salem, OR 97301"
                    required
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="City">
                    <Input name="city" autoComplete="address-level2" placeholder="Salem" />
                  </Field>
                  <Field label="Postal code">
                    <Input name="postal" autoComplete="postal-code" placeholder="97301" />
                  </Field>
                </div>
              </CardContent>
            </Card>

            {/* 3. Delivery speed */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TruckIcon className="size-4 text-muted-foreground" aria-hidden />
                  3. Delivery speed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  name="delivery"
                  aria-label="Delivery method"
                  variant="cards"
                  value={current}
                  onValueChange={change}
                  options={delivery.map(([label, price]) => ({
                    label,
                    value: label,
                    description: label === "Express" ? "Arrives in 1–2 business days · Priority handling" : "Arrives in 4–6 business days · Carbon-neutral parcel",
                    trailing: usd(price),
                  }))}
                />
              </CardContent>
            </Card>

            {/* 4. Demo payment */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCardIcon className="size-4 text-muted-foreground" aria-hidden />
                  4. Payment method
                </CardTitle>
                <CardDescription>Interactive preview fields only. Do not enter a real card number.</CardDescription>
                <div data-slot="card-action">
                  <Badge tone="warning" size="sm">Demo fields</Badge>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <SegmentedControl
                  size="sm"
                  aria-label="Payment type"
                  value={paymentMode}
                  onValueChange={(next) => setPaymentMode(next as "card" | "invoice")}
                  options={[
                    { value: "card", label: "Demo card" },
                    { value: "invoice", label: "Net 30 invoice" },
                  ]}
                />

                {paymentMode === "card" ? (
                  <div className="grid gap-4 rounded-xl border border-border bg-tray/50 p-4">
                    <Field label="Demo card number" description="Test value, never sent.">
                      <Input
                        name="demoCard"
                        autoComplete="off"
                        inputMode="numeric"
                        defaultValue="4242 •••• •••• 4242"
                      />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Demo expiry">
                        <Input name="demoExp" autoComplete="off" defaultValue="09 / 29" />
                      </Field>
                      <Field label="Demo security code">
                        <Input name="demoCvc" autoComplete="off" defaultValue="123" />
                      </Field>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-border bg-tray/50 p-4 text-xs text-muted-foreground">
                    An itemized Net 30 invoice will be issued to your billing email once the shipment leaves Portland.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right sticky order summary */}
          <Card className="lg:sticky lg:top-6">
            <CardHeader>
              <CardTitle>Order summary</CardTitle>
              <CardDescription>{items.reduce((n, i) => n + i.quantity, 0)} items</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <ul className="divide-y divide-border border-y border-border">
                {items.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="font-medium">
                        {item.name} <span className="text-muted-foreground">× {item.quantity}</span>
                      </p>
                      {item.variant ? <p className="text-xs text-muted-foreground">{item.variant}</p> : null}
                    </div>
                    <span className="shrink-0 tabular-nums">{usd(item.cents * item.quantity)}</span>
                  </li>
                ))}
              </ul>

              <div className="flex gap-2">
                <Input
                  inputSize="sm"
                  aria-label="Discount code"
                  placeholder="Code (MARLOW10)"
                  value={promo}
                  aria-invalid={!!promoError}
                  onValueChange={(next) => { setPromo(next); setPromoError(""); }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const valid = promo.trim().toUpperCase() === "MARLOW10";
                    setPromoApplied(valid);
                    setPromoError(valid ? "" : promo.trim() ? "That code is not active. Try MARLOW10." : "Enter a code first.");
                  }}
                >
                  <TagIcon /> Apply
                </Button>
              </div>
              {promoError ? <p role="alert" className="-mt-2 text-xs text-destructive">{promoError}</p> : null}

              <dl className="flex flex-col gap-2 text-[13px]">
                <div className="flex justify-between text-muted-foreground">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums">{usd(subtotal)}</dd>
                </div>
                {discount > 0 ? (
                  <div className="flex justify-between text-success">
                    <dt>Discount (10%)</dt>
                    <dd className="tabular-nums">−{usd(discount)}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between text-muted-foreground">
                  <dt>Shipping ({current})</dt>
                  <dd className="tabular-nums">{usd(shipping)}</dd>
                </div>
                <div className="mt-1 flex justify-between border-t border-border pt-3 text-base font-medium">
                  <dt>Total</dt>
                  <dd className="tabular-nums">{usd(total)}</dd>
                </div>
              </dl>

              {errors.order ? (
                <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {errors.order}
                </p>
              ) : null}

              <Button className="w-full" size="lg" type="submit" loading={busy} disabled={!items.length || !method}>
                Place order
              </Button>
            </CardContent>
          </Card>
        </form>
      )}
    </section>
  );
}
