"use client";

import { ArrowRightIcon, CheckCircle2Icon, CreditCardIcon, DownloadIcon, MapPinIcon, PackageIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export type OrderSummaryItem = { id: string; name: string; variant?: string; cents: number; quantity: number };

export type OrderSummaryProps = Omit<
  ComponentProps<"section">,
  "heading" | "items" | "shipping" | "action" | "href"
> & {
  heading?: string;
  orderNumber?: string;
  items?: OrderSummaryItem[];
  shipping?: number;
  discount?: number;
  tax?: number;
  action?: string;
  href?: string;
};

const defaultItems: OrderSummaryItem[] = [
  { id: "kettle", name: "Gooseneck stovetop kettle", variant: "0.9 L · Matte Graphite", cents: 11800, quantity: 1 },
  { id: "board", name: "End-grain white oak board", variant: "40 cm · Oiled oak", cents: 7400, quantity: 1 },
  { id: "mug", name: "Stoneware espresso cup set", variant: "Speckled clay · Set of 2", cents: 3800, quantity: 2 },
];

export function OrderSummary({
  heading = "Order summary",
  orderNumber = "KT-9048",
  items = defaultItems,
  shipping = 0,
  discount = 1500,
  tax = 2024,
  action = "Track shipment",
  href = "#tracking",
  className,
  ...rest
}: OrderSummaryProps) {
  const [notice, setNotice] = useState("");
  const subtotal = items.reduce((sum, item) => sum + item.cents * item.quantity, 0);
  const total = Math.max(0, subtotal - discount) + shipping + tax;

  return (
    <section
      data-slot="order-summary"
      className={cn("mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 py-8 text-sm [overflow-wrap:anywhere] sm:px-6", className)}
      {...rest}
    >
      <p role="status" className="sr-only">{notice}</p>

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border bg-tray/50">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-lg tracking-tight">{heading}</CardTitle>
            <Badge tone="success" dot>Confirmed</Badge>
          </div>
          <CardDescription>Order #{orderNumber} · Placed May 12, 2027 · Est. delivery May 15</CardDescription>
          <div data-slot="card-action">
            <Button variant="outline" size="xs" onClick={() => setNotice(`Downloaded receipt for ${orderNumber}.`)}>
              <DownloadIcon /> Receipt
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-6 pt-5">
          {/* Shipping & payment details */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-tray/45 p-3.5 text-xs">
              <MapPinIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              <div>
                <p className="font-medium text-foreground">Shipping address</p>
                <p className="mt-0.5 text-muted-foreground">Maya Lindholm</p>
                <p className="text-muted-foreground">412 Fernhollow Lane, Seattle, WA 98107</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-tray/45 p-3.5 text-xs">
              <CreditCardIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              <div>
                <p className="font-medium text-foreground">Payment and delivery</p>
                <p className="mt-0.5 text-muted-foreground">Visa ending in 4242</p>
                <p className="text-muted-foreground">Cascadia Parcel · Free standard</p>
              </div>
            </div>
          </div>

          {items.length ? (
            <>
              <ul className="divide-y divide-border border-y border-border">
                {items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3.5 py-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tray text-muted-foreground">
                      <PackageIcon className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-pretty">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.variant ? `${item.variant} · ` : ""}Qty {item.quantity} × {usd(item.cents)}
                      </p>
                    </div>
                    <span className="shrink-0 font-medium tabular-nums">{usd(item.cents * item.quantity)}</span>
                  </li>
                ))}
              </ul>

              <dl className="flex flex-col gap-2 text-[13px]">
                <div className="flex justify-between text-muted-foreground">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums">{usd(subtotal)}</dd>
                </div>
                {discount > 0 ? (
                  <div className="flex justify-between text-success">
                    <dt>Studio member savings</dt>
                    <dd className="tabular-nums">−{usd(discount)}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between text-muted-foreground">
                  <dt>Shipping</dt>
                  <dd className="tabular-nums">{shipping === 0 ? "Free" : usd(shipping)}</dd>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <dt>Estimated tax</dt>
                  <dd className="tabular-nums">{usd(tax)}</dd>
                </div>
                <div className="mt-1 flex justify-between border-t border-border pt-3 text-base font-medium">
                  <dt>Total paid</dt>
                  <dd className="tabular-nums">{usd(total)}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs text-success">
                  <CheckCircle2Icon className="size-4" aria-hidden />
                  Receipt emailed to maya@northwind.example
                </span>
                <a className={buttonVariants({ size: "md" })} href={href}>
                  {action}
                  <ArrowRightIcon className="rtl:-scale-x-100" />
                </a>
              </div>
            </>
          ) : (
            <p className="py-8 text-center text-muted-foreground">Your order is empty.</p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
