"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { useAgentValue } from "@/hooks/use-agent-value";
import { ProductArt } from "@/lib/product-art";
import { cn } from "@/lib/utils";

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export type CheckoutItem = {
  id: string;
  name: string;
  variant?: string;
  cents: number;
  quantity: number;
  /** An `<img>` or your own picture component. */
  image?: ReactNode;
};
export type CheckoutDelivery = { name: string; cents: number; when: string };

export type CheckoutProps = Omit<ComponentProps<"section">, "onSubmit" | "defaultValue"> & {
  heading?: string;
  items?: CheckoutItem[];
  delivery?: CheckoutDelivery[];
  /** The card form from your payment provider. The sample fields have no names, so they are never sent. */
  payment?: ReactNode;
  /** Discounts by code, as a share of the subtotal. Check them again on the server. */
  codes?: Record<string, number>;
  /** Small print under the button. */
  note?: string;
  onSubmit?: (data: FormData, totalCents: number) => void | Promise<void>;
  /** Shown once the order went through. */
  done?: ReactNode;
  /** The chosen delivery. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
};

const inBag: CheckoutItem[] = [
  { id: "kettle", name: "Gooseneck stovetop kettle", variant: "Graphite, 0.9 liters", cents: 11800, quantity: 1, image: <ProductArt name="kettle" /> },
  { id: "board", name: "End-grain oak board", variant: "40 cm", cents: 7400, quantity: 1, image: <ProductArt name="board" /> },
  { id: "apron", name: "Washed linen apron", variant: "One size", cents: 5400, quantity: 1, image: <ProductArt name="apron" /> },
];

const SampleCard = () => (
  <div className="grid grid-cols-2 gap-4">
    <Field label="Card number" className="col-span-2">
      <Input inputSize="lg" inputMode="numeric" autoComplete="off" placeholder="1234 1234 1234 1234" />
    </Field>
    <Field label="Expires">
      <Input inputSize="lg" inputMode="numeric" autoComplete="off" placeholder="MM / YY" />
    </Field>
    <Field label="Security code">
      <Input inputSize="lg" inputMode="numeric" autoComplete="off" placeholder="123" />
    </Field>
  </div>
);

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 text-base font-medium">{title}</h2>
      {children}
    </section>
  );
}

export function Checkout({
  heading = "Checkout",
  items = inBag,
  delivery = [
    { name: "Ground", cents: 600, when: "Arrives May 17 to 19" },
    { name: "Express", cents: 1400, when: "Arrives May 14" },
  ],
  payment = <SampleCard />,
  codes = { MARLOW10: 0.1 },
  note = "This is a sample checkout. Nothing is charged.",
  onSubmit,
  done,
  value,
  defaultValue = delivery[0]?.name ?? "",
  onValueChange,
  className,
  ...props
}: CheckoutProps) {
  const [chosen, setChosen] = useAgentValue(value, defaultValue, onValueChange);
  const [code, setCode] = useState("");
  const [discountRate, setDiscountRate] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"open" | "sending" | "done">("open");

  const subtotal = items.reduce((sum, item) => sum + item.cents * item.quantity, 0);
  const discount = Math.round(subtotal * discountRate);
  const shipping = delivery.find((entry) => entry.name === chosen)?.cents ?? 0;
  const total = subtotal - discount + shipping;

  function applyCode() {
    const rate = codes[code.trim().toUpperCase()];
    setDiscountRate(rate ?? 0);
    setErrors((current) => ({ ...current, code: rate ? "" : code.trim() ? "That code does not work." : "Enter a code first." }));
  }

  async function submit(form: HTMLFormElement) {
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const found: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text("email"))) found.email = "Enter a full email address.";
    if (!text("address")) found.address = "Enter the street and number.";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) return (form.elements.namedItem(first) as HTMLElement | null)?.focus();
    setState("sending");
    try {
      await onSubmit?.(data, total);
      setState("done");
    } catch {
      setErrors({ order: "The order did not go through, and you were not charged. Try again." });
      setState("open");
    }
  }

  if (state === "done")
    return (
      <section data-slot="checkout" role="status" className={cn("grid min-h-120 w-full place-items-center px-4 text-center text-sm", className)} {...props}>
        {done ?? (
          <div>
            <h1 className="text-3xl font-medium tracking-tight">Your order is in</h1>
            <p className="mt-2 text-base text-muted-foreground tabular-nums">{usd(total)}, sent by {chosen.toLowerCase()} delivery</p>
          </div>
        )}
      </section>
    );

  return (
    <section data-slot="checkout" className={cn("mx-auto w-full max-w-5xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)} {...props}>
      <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
      <form
        method="post"
        noValidate
        className="mt-8 grid items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_23rem]"
        onSubmit={(event) => {
          event.preventDefault();
          if (state === "open") void submit(event.currentTarget);
        }}
      >
        <div className="grid gap-10">
          <Part title="Contact">
            <Field label="Email" error={errors.email}>
              <Input inputSize="lg" name="email" type="email" autoComplete="email" placeholder="lea@example.com" required />
            </Field>
          </Part>
          <Part title="Deliver to">
            <div className="grid grid-cols-6 gap-4">
              <Field label="Full name" className="col-span-6">
                <Input inputSize="lg" name="name" autoComplete="name" />
              </Field>
              <Field label="Address" error={errors.address} className="col-span-6">
                <Input inputSize="lg" name="address" autoComplete="street-address" placeholder="Street and number" required />
              </Field>
              <Field label="City" className="col-span-6 sm:col-span-3">
                <Input inputSize="lg" name="city" autoComplete="address-level2" />
              </Field>
              <Field label="State" className="col-span-3 sm:col-span-1">
                <Input inputSize="lg" name="state" autoComplete="address-level1" placeholder="OR" />
              </Field>
              <Field label="ZIP code" className="col-span-3 sm:col-span-2">
                <Input inputSize="lg" name="postal" inputMode="numeric" autoComplete="postal-code" />
              </Field>
            </div>
          </Part>
          <Part title="Delivery">
            <RadioGroup
              name="delivery"
              aria-label="Delivery"
              variant="cards"
              value={chosen}
              onValueChange={setChosen}
              options={delivery.map((entry) => ({ value: entry.name, label: entry.name, description: entry.when, trailing: usd(entry.cents) }))}
            />
          </Part>
          <Part title="Pay by card">{payment}</Part>
        </div>

        <aside aria-label="Your order" className="rounded-3xl bg-tray p-5 sm:p-6 lg:sticky lg:top-6">
          <ul className="grid gap-4">
            {items.map((item) => (
              <li key={item.id} className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-3.5">
                <div className="aspect-4/5 overflow-hidden rounded-lg [&>*]:size-full [&>*]:object-cover">{item.image}</div>
                <div>
                  <p className="font-medium text-pretty">{item.name}</p>
                  <p className="text-[13px] text-muted-foreground">
                    {item.variant}
                    {item.quantity > 1 ? `, ${item.quantity} of them` : ""}
                  </p>
                </div>
                <p className="tabular-nums">{usd(item.cents * item.quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex gap-2">
            <Input
              aria-label="Discount code"
              placeholder="Discount code"
              value={code}
              aria-invalid={!!errors.code}
              onValueChange={(next) => {
                setCode(next);
                setErrors((current) => ({ ...current, code: "" }));
              }}
            />
            <Button variant="outline" onClick={applyCode}>
              Apply
            </Button>
          </div>
          {errors.code ? <p role="alert" className="mt-1.5 text-[13px] text-destructive">{errors.code}</p> : null}
          <dl className="mt-5 grid gap-2 border-t border-border pt-4 text-muted-foreground">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{usd(subtotal)}</dd>
            </div>
            {discount ? (
              <div className="flex justify-between">
                <dt>Discount ({discountRate * 100}%)</dt>
                <dd className="tabular-nums">−{usd(discount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt>Shipping</dt>
              <dd className="tabular-nums">{usd(shipping)}</dd>
            </div>
            <div className="mt-2 flex items-baseline justify-between border-t border-border pt-4 text-base font-medium text-foreground">
              <dt>Total</dt>
              <dd className="text-xl tracking-tight tabular-nums">{usd(total)}</dd>
            </div>
          </dl>
          {errors.order ? <p role="alert" className="mt-4 text-[13px] text-destructive">{errors.order}</p> : null}
          <Button type="submit" size="lg" className="mt-5 w-full" loading={state === "sending"} disabled={!items.length}>
            Place order
          </Button>
          {note ? <p className="mt-3 text-center text-[13px] text-muted-foreground">{note}</p> : null}
        </aside>
      </form>
    </section>
  );
}
