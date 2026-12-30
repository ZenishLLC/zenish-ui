"use client";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowRightIcon } from "lucide-react";
import { type ComponentProps } from "react";
const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
export type OrderSummaryProps = Omit<
  ComponentProps<"section">,
  "heading" | "items" | "shipping" | "action" | "href"
> & {
  heading?: string;
  items?: { id: string; name: string; cents: number; quantity: number }[];
  shipping?: number;
  action?: string;
  href?: string;
};
export function OrderSummary({
  heading = "Order summary",
  items = [
    { id: "estuary", name: "Estuary, issue 8", cents: 2400, quantity: 1 },
    { id: "atlas", name: "Pocket atlas", cents: 1250, quantity: 2 },
  ],
  shipping = 600,
  action = "Continue to checkout",
  href = "/checkout",
  className,
  ...rest
}: OrderSummaryProps) {
  const total = items.reduce((n, p) => n + p.cents * p.quantity, shipping);
  return (
    <section
      data-slot="order-summary"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-lg",
        className,
      )}
      {...rest}
    >
      <Card className="p-6">
        <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
        {items.length ? (
          <>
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
            <a className={buttonVariants({ size: "lg" })} href={href}>
              {action}
              <ArrowRightIcon className="rtl:-scale-x-100" />
            </a>
          </>
        ) : (
          <p className="mt-6">Your order is empty.</p>
        )}
      </Card>
    </section>
  );
}
