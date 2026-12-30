"use client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PrinterIcon } from "lucide-react";
import { type ComponentProps } from "react";
const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
export type InvoiceProps = Omit<
  ComponentProps<"section">,
  "heading" | "company" | "recipient" | "due" | "items" | "shipping"
> & {
  heading?: string;
  company?: string;
  recipient?: string;
  due?: string;
  items?: { id: string; name: string; cents: number; quantity: number }[];
  shipping?: number;
};
export function Invoice({
  heading = "Invoice #1042",
  company = "East Pier Press",
  recipient = "Atlas Editions",
  due = "June 15, 2027",
  items = [
    { id: "estuary", name: "Estuary, issue 8", cents: 2400, quantity: 1 },
    { id: "atlas", name: "Pocket atlas", cents: 1250, quantity: 2 },
  ],
  shipping = 600,
  className,
  ...rest
}: InvoiceProps) {
  const total = items.reduce((n, p) => n + p.cents * p.quantity, shipping);
  return (
    <section
      data-slot="invoice"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-3xl",
        className,
      )}
      {...rest}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
        <Button variant="outline" className="print:hidden" onClick={() => window.print()}>
          <PrinterIcon />
          Print invoice
        </Button>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-6 border-y py-6">
        <p>
          <span className="mb-2 block text-muted-foreground">From</span>
          {company}
        </p>
        <p>
          <span className="mb-2 block text-muted-foreground">Bill to</span>
          {recipient}
        </p>
      </div>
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
      <p className="text-muted-foreground">Payment due {due}</p>
    </section>
  );
}
