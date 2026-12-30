"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { ProductArt } from "@/lib/product-art";
import { cn } from "@/lib/utils";

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export type OrderSummaryItem = {
  id: string;
  name: string;
  variant?: string;
  cents: number;
  quantity: number;
  /** An `<img>` or your own picture component. */
  image?: ReactNode;
};

export type OrderSummaryProps = Omit<ComponentProps<"section">, "children"> & {
  heading?: string;
  /** What happens next, in one sentence. */
  message?: string;
  items?: OrderSummaryItem[];
  /** Order number, address, payment and anything else worth keeping. */
  facts?: { label: string; value: ReactNode }[];
  shipping?: number;
  discount?: number;
  tax?: number;
  action?: string;
  href?: string;
  /** Adds a receipt button. It waits for this to finish. */
  onReceipt?: () => void | Promise<void>;
};

const bought: OrderSummaryItem[] = [
  { id: "kettle", name: "Gooseneck stovetop kettle", variant: "Graphite, 0.9 liters", cents: 11800, quantity: 1, image: <ProductArt name="kettle" /> },
  { id: "board", name: "End-grain oak board", variant: "40 cm", cents: 7400, quantity: 1, image: <ProductArt name="board" /> },
  { id: "cups", name: "Stoneware espresso cup set", variant: "Speckled clay", cents: 3800, quantity: 2, image: <ProductArt name="cups" /> },
];

export function OrderSummary({
  heading = "Thank you, Maya",
  message = "Your order is in. It should arrive on Saturday, May 15, and we will write when it leaves.",
  items = bought,
  facts = [
    { label: "Order", value: "MK-9048, placed May 12" },
    { label: "Going to", value: "412 Fernhollow Lane, Seattle, WA 98107" },
    { label: "Paid with", value: "Visa ending in 4242" },
    { label: "Receipt sent to", value: "maya@linden.example" },
  ],
  shipping = 0,
  discount = 1500,
  tax = 2024,
  action = "Follow the delivery",
  href = "#tracking",
  onReceipt,
  className,
  ...props
}: OrderSummaryProps) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const subtotal = items.reduce((sum, item) => sum + item.cents * item.quantity, 0);
  const lines = [["Subtotal", usd(subtotal)], ...(discount ? [["Member discount", `−${usd(discount)}`]] : []), ["Shipping", shipping ? usd(shipping) : "Free"], ["Tax", usd(tax)]];

  async function getReceipt() {
    setBusy(true);
    setFailed(false);
    try {
      await onReceipt?.();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section data-slot="order-summary" className={cn("mx-auto grid w-full max-w-5xl gap-x-20 gap-y-10 px-4 py-10 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]", className)} {...props}>
      <div>
        <h1 className="text-4xl/[1.05] font-medium tracking-[-0.035em] text-balance sm:text-5xl/[1.02]">{heading}</h1>
        <p className="mt-4 max-w-md text-base/7 text-pretty text-muted-foreground">{message}</p>
        <div className="mt-7 flex flex-wrap gap-2.5">
          <ButtonLink href={href} size="lg">{action}</ButtonLink>
          {onReceipt ? (
            <Button variant="ghost" size="lg" loading={busy} onClick={getReceipt}>
              Save the receipt
            </Button>
          ) : null}
        </div>
        {failed ? <p role="alert" className="mt-3 text-[13px] text-destructive">The receipt could not be made. Try again in a minute.</p> : null}
        <dl className="mt-12 border-b border-border">
          {facts.map((fact) => (
            <div key={fact.label} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-4 border-t border-border py-3">
              <dt className="text-muted-foreground">{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="self-start rounded-3xl bg-tray p-5 sm:p-6">
        <ul className="grid gap-4">
          {items.map((item) => (
            <li key={item.id} className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-4">
              <div className="aspect-4/5 overflow-hidden rounded-lg [&>*]:size-full [&>*]:object-cover">{item.image}</div>
              <div>
                <p className="font-medium text-pretty">{item.name}</p>
                <p className="mt-0.5 text-[13px] text-muted-foreground">
                  {item.variant}
                  {item.quantity > 1 ? <span className="block">{item.quantity} at {usd(item.cents)}</span> : null}
                </p>
              </div>
              <p className="tabular-nums">{usd(item.cents * item.quantity)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-6 grid gap-2 border-t border-border pt-4">
          {lines.map(([term, amount]) => (
            <div key={term} className="flex justify-between text-muted-foreground">
              <dt>{term}</dt>
              <dd className="tabular-nums">{amount}</dd>
            </div>
          ))}
          <div className="mt-2 flex items-baseline justify-between border-t border-border pt-4 text-base font-medium">
            <dt>Total</dt>
            <dd className="text-xl tracking-tight tabular-nums">{usd(Math.max(0, subtotal - discount) + shipping + tax)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
