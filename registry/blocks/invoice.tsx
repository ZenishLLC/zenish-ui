"use client";

import { PrinterIcon } from "lucide-react";
import { type ComponentProps, type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export type InvoiceLine = { id: string; name: string; detail?: string; cents: number; quantity: number; unit?: string };
export type InvoiceParty = { name: string; lines: string[] };

export type InvoiceProps = Omit<ComponentProps<"section">, "children"> & {
  number?: string;
  /** Your logo. */
  logo?: ReactNode;
  from?: InvoiceParty;
  to?: InvoiceParty;
  issued?: string;
  due?: string;
  items?: InvoiceLine[];
  /** Amounts that change the total after the lines. Use a negative number for a credit. */
  adjustments?: { label: string; cents: number }[];
  /** How to pay, one line each. */
  payment?: { label: string; value: string }[];
  note?: string;
  /** Adds a PDF button. It waits for this to finish. */
  onDownload?: () => void | Promise<void>;
  /** Adds a pay button. */
  onPay?: () => void | Promise<void>;
};

const work: InvoiceLine[] = [
  { id: "design", name: "Design of the reading room", detail: "Drawings, second round", cents: 24000, quantity: 32, unit: "hours" },
  { id: "light", name: "Daylight study", detail: "North side, with timber slats", cents: 21000, quantity: 14, unit: "hours" },
  { id: "roof", name: "Work with the roof engineer", cents: 22500, quantity: 8, unit: "hours" },
  { id: "samples", name: "Wood and stone samples", detail: "Delivered to the committee", cents: 48500, quantity: 1 },
  { id: "permit", name: "City permit fee", detail: "Paid for you, at cost", cents: 32000, quantity: 1 },
];

const Mark = () => (
  <svg aria-hidden viewBox="0 0 40 40" className="size-10" fill="none" stroke="currentColor" strokeWidth="2.4">
    <circle cx="20" cy="20" r="18" />
    <path d="M2.5 24h35M20 24V2" />
  </svg>
);

export function Invoice({
  number = "2027-0412",
  logo = <Mark />,
  from = { name: "Solstice Architecture", lines: ["410 Larkmoor Street, Suite 300", "Portland, OR 97205", "billing@solstice.example"] },
  to = { name: "Oakview Civic Trust", lines: ["820 Oakview Plaza", "Portland, OR 97204"] },
  issued = "May 14, 2027",
  due = "June 13, 2027",
  items = work,
  adjustments = [{ label: "Deposit already paid", cents: -250000 }],
  payment = [
    { label: "Bank", value: "Cascadia Business Bank" },
    { label: "Routing", value: "000000000" },
    { label: "Account", value: "000 1122 3344" },
  ],
  note = "Thank you. Please put the invoice number on your transfer.",
  onDownload,
  onPay,
  className,
  ...props
}: InvoiceProps) {
  const [busy, setBusy] = useState<"pdf" | "pay" | null>(null);
  const [failed, setFailed] = useState(false);
  const subtotal = items.reduce((sum, item) => sum + item.cents * item.quantity, 0);
  const total = adjustments.reduce((sum, entry) => sum + entry.cents, subtotal);

  async function run(kind: "pdf" | "pay", action: () => void | Promise<void>) {
    setBusy(kind);
    setFailed(false);
    try {
      await action();
    } catch {
      setFailed(true);
    } finally {
      setBusy(null);
    }
  }

  return (
    <section data-slot="invoice" className={cn("mx-auto w-full max-w-3xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10 print:max-w-none print:p-0", className)} {...props}>
      <div className="mb-4 flex flex-wrap items-center justify-end gap-2 print:hidden">
        {failed ? <p role="alert" className="me-auto text-[13px] text-destructive">That did not work. Try again.</p> : null}
        <Button variant="ghost" onClick={() => window.print()}>
          <PrinterIcon /> Print
        </Button>
        {onDownload ? <Button variant="outline" loading={busy === "pdf"} onClick={() => run("pdf", onDownload)}>Download PDF</Button> : null}
        {onPay ? <Button loading={busy === "pay"} onClick={() => run("pay", onPay)}>Pay {usd(total)}</Button> : null}
      </div>

      <article className="rounded-sm border border-border bg-card p-6 shadow-md sm:p-12 print:border-0 print:p-0 print:shadow-none">
        <header className="flex items-start justify-between gap-6">
          {logo}
          <p className="text-end text-[13px] text-muted-foreground">
            <span className="block text-sm font-medium text-foreground">{from.name}</span>
            {from.lines.map((line) => <span key={line} className="block">{line}</span>)}
          </p>
        </header>

        <h1 className="mt-12 text-4xl font-medium tracking-[-0.035em] tabular-nums sm:mt-16 sm:text-5xl">{usd(total)}</h1>
        <p className="mt-2 text-base text-muted-foreground">Due {due}</p>

        <dl className="mt-10 grid grid-cols-2 gap-6 text-[13px] sm:grid-cols-[2fr_1fr_1fr]">
          <div className="max-sm:col-span-2">
            <dt className="text-muted-foreground">Billed to</dt>
            <dd className="mt-1">
              <span className="block font-medium">{to.name}</span>
              {to.lines.map((line) => <span key={line} className="block">{line}</span>)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Invoice</dt>
            <dd className="mt-1 tabular-nums">{number}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Date</dt>
            <dd className="mt-1 tabular-nums">{issued}</dd>
          </div>
        </dl>

        <table className="mt-10 w-full">
          <thead className="border-b border-foreground text-[13px] text-muted-foreground">
            <tr>
              <th scope="col" className="pb-2.5 text-start font-normal">For</th>
              <th scope="col" className="w-28 pb-2.5 text-end font-normal max-sm:hidden">Amount</th>
              <th scope="col" className="w-24 pb-2.5 text-end font-normal max-sm:hidden">Each</th>
              <th scope="col" className="w-28 pb-2.5 text-end font-normal">Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const amount = item.unit ? `${item.quantity} ${item.unit}` : item.quantity;
              return (
                <tr key={item.id} className="border-b border-border align-top [&>*]:py-3">
                  <th scope="row" className="pe-4 text-start font-normal">
                    {item.name}
                    {item.detail ? <span className="block text-[13px] text-muted-foreground">{item.detail}</span> : null}
                    <span className="block text-[13px] text-muted-foreground tabular-nums sm:hidden">{amount} at {usd(item.cents)}</span>
                  </th>
                  <td className="text-end text-muted-foreground tabular-nums max-sm:hidden">{amount}</td>
                  <td className="text-end text-muted-foreground tabular-nums max-sm:hidden">{usd(item.cents)}</td>
                  <td className="text-end whitespace-nowrap tabular-nums">{usd(item.cents * item.quantity)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="mt-6 grid gap-x-12 gap-y-10 sm:grid-cols-2">
          <dl className="grid content-start gap-1.5 text-[13px] max-sm:order-last">
            {payment.map((entry) => (
              <div key={entry.label} className="grid grid-cols-[4.5rem_minmax(0,1fr)]">
                <dt className="text-muted-foreground">{entry.label}</dt>
                <dd className="tabular-nums">{entry.value}</dd>
              </div>
            ))}
          </dl>
          <dl className="grid content-start gap-2">
            {[{ label: "Subtotal", cents: subtotal }, ...adjustments].map((entry) => (
              <div key={entry.label} className="flex justify-between text-muted-foreground">
                <dt>{entry.label}</dt>
                <dd className="tabular-nums">{entry.cents < 0 ? `−${usd(-entry.cents)}` : usd(entry.cents)}</dd>
              </div>
            ))}
            <div className="mt-1 flex justify-between border-t border-foreground pt-3 text-base font-medium">
              <dt>To pay</dt>
              <dd className="tabular-nums">{usd(total)}</dd>
            </div>
          </dl>
        </div>
        {note ? <p className="mt-12 text-[13px] text-muted-foreground">{note}</p> : null}
      </article>
    </section>
  );
}
