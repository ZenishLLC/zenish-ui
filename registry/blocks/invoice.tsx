"use client";

import { DownloadIcon, PrinterIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export type InvoiceLine = { id: string; name: string; detail?: string; cents: number; quantity: number; unit?: string };

export type InvoiceProps = Omit<
  ComponentProps<"section">,
  "heading" | "company" | "recipient" | "due" | "items" | "shipping"
> & {
  heading?: string;
  company?: string;
  recipient?: string;
  issued?: string;
  due?: string;
  items?: InvoiceLine[];
  shipping?: number;
};

const defaultLines: InvoiceLine[] = [
  { id: "l1", name: "Schematic design & site massing", detail: "Phase 2 architectural drawings · Oakview Library", cents: 24000, quantity: 32, unit: "hrs" },
  { id: "l2", name: "Daylight & acoustic modeling", detail: "North facade cedar louver study (Rev 4)", cents: 21000, quantity: 14, unit: "hrs" },
  { id: "l3", name: "Structural engineering coordination", detail: "Roof truss span verification", cents: 22500, quantity: 8, unit: "hrs" },
  { id: "l4", name: "Timber & terrazzo sample procurement", detail: "Material board delivery to civic committee", cents: 48500, quantity: 1, unit: "lot" },
  { id: "l5", name: "Municipal zoning variance filing fee", detail: "Reimbursable pass-through receipt #ZV-884", cents: 32000, quantity: 1, unit: "fee" },
];

export function Invoice({
  heading = "INV-2027-0412",
  company = "Solstice Architecture LLC",
  recipient = "Oakview Civic Trust",
  issued = "May 14, 2027",
  due = "June 13, 2027",
  items = defaultLines,
  shipping = 0,
  className,
  ...rest
}: InvoiceProps) {
  const [notice, setNotice] = useState("");
  const subtotal = items.reduce((sum, item) => sum + item.cents * item.quantity, 0);
  const retainerCredit = 250000;
  const total = Math.max(0, subtotal - retainerCredit) + shipping;

  return (
    <section
      data-slot="invoice"
      className={cn(
        "mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8 print:max-w-none print:p-0",
        className,
      )}
      {...rest}
    >
      <p role="status" className="sr-only">{notice}</p>

      {/* Non-printing action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2.5">
          <Badge tone="warning" dot>Due in 30 days</Badge>
          <span className="text-xs text-muted-foreground">Reference {heading}</span>
          <CopyButton value={heading} aria-label="Copy invoice number" />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setNotice(`Prepared ${heading}.pdf for download.`)}>
            <DownloadIcon /> Download PDF
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <PrinterIcon /> Print invoice
          </Button>
        </div>
      </div>

      {/* True paper document sheet */}
      <Card className="overflow-hidden p-6 sm:p-10 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        {/* Document header */}
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-border pb-8">
          <div className="flex items-start gap-3.5">
            <svg aria-hidden viewBox="0 0 36 36" className="size-10 shrink-0 text-foreground" fill="none">
              <rect x="1" y="1" width="34" height="34" rx="9" stroke="currentColor" strokeWidth="1.6" />
              <path d="M10 24 L18 10 L26 24 Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              <line x1="14" y1="19" x2="22" y2="19" stroke="var(--brand)" strokeWidth="1.8" />
            </svg>
            <div>
              <h1 className="text-lg font-medium tracking-tight">{company}</h1>
              <p className="mt-0.5 text-xs text-muted-foreground">410 Larkmoor Street, Suite 300 · Portland, OR 97205</p>
              <p className="text-xs text-muted-foreground">billing@solsticearch.example · Tax ID ends 1988</p>
            </div>
          </div>

          <div className="text-start sm:text-end">
            <p className="text-2xl font-medium tracking-tight">Invoice</p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">{heading}</p>
            <dl className="mt-3 grid grid-cols-[auto_auto] gap-x-4 gap-y-1 text-xs">
              <dt className="text-muted-foreground">Issued</dt>
              <dd className="font-medium tabular-nums">{issued}</dd>
              <dt className="text-muted-foreground">Due date</dt>
              <dd className="font-medium tabular-nums">{due}</dd>
              <dt className="text-muted-foreground">Terms</dt>
              <dd className="font-medium">Net 30</dd>
            </dl>
          </div>
        </header>

        {/* Bill-to & Project strip */}
        <div className="grid gap-6 border-b border-border py-6 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Bill to</p>
            <p className="mt-1.5 font-medium">{recipient}</p>
            <p className="text-xs text-muted-foreground">Attn: Accounts Payable</p>
            <p className="text-xs text-muted-foreground">820 Oakview Plaza, Portland, OR 97204</p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Project</p>
            <p className="mt-1.5 font-medium">Oakview Library Annex</p>
            <p className="text-xs text-muted-foreground">Contract #OCT-2027-09 · Phase 2</p>
          </div>
          <div className="rounded-xl bg-tray/70 p-3.5 sm:text-end">
            <p className="text-xs text-muted-foreground">Amount due</p>
            <p className="mt-1 text-2xl font-medium tracking-tight tabular-nums">{usd(total)}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Due {due}</p>
          </div>
        </div>

        {/* Line items table */}
        <div className="my-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="max-sm:ps-0">Description</TableHead>
                <TableHead numeric className="hidden w-24 sm:table-cell">Qty</TableHead>
                <TableHead numeric className="hidden w-28 sm:table-cell">Rate</TableHead>
                <TableHead numeric className="max-sm:pe-0 sm:w-28">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((line) => (
                <TableRow key={line.id}>
                  <TableCell className="py-2.5 whitespace-normal max-sm:ps-0">
                    <span className="block font-medium">{line.name}</span>
                    {line.detail ? <span className="block text-xs text-muted-foreground">{line.detail}</span> : null}
                    <span className="block text-xs text-muted-foreground tabular-nums sm:hidden">{line.quantity} {line.unit} at {usd(line.cents)}</span>
                  </TableCell>
                  <TableCell numeric className="hidden text-muted-foreground sm:table-cell">
                    {line.quantity} {line.unit ?? ""}
                  </TableCell>
                  <TableCell numeric className="hidden text-muted-foreground sm:table-cell">
                    {usd(line.cents)}
                  </TableCell>
                  <TableCell numeric className="align-top font-medium max-sm:pt-2.5 max-sm:pe-0 sm:align-middle">
                    {usd(line.cents * line.quantity)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Totals */}
        <div className="ms-auto flex w-full max-w-xs flex-col gap-2 border-t border-border pt-4 text-[13px]">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span className="tabular-nums">{usd(subtotal)}</span>
          </div>
          <div className="flex justify-between text-success">
            <span>Retainer credit applied</span>
            <span className="tabular-nums">−{usd(retainerCredit)}</span>
          </div>
          {shipping > 0 ? (
            <div className="flex justify-between text-muted-foreground">
              <span>Courier & handling</span>
              <span className="tabular-nums">{usd(shipping)}</span>
            </div>
          ) : null}
          <div className="mt-1 flex justify-between border-t border-border pt-3 text-base font-medium">
            <span>Balance due (USD)</span>
            <span className="tabular-nums">{usd(total)}</span>
          </div>
        </div>

        {/* Payment footer */}
        <footer className="mt-8 grid gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:grid-cols-2">
          <div>
            <p className="font-medium text-foreground">ACH / Wire details (sample)</p>
            <p className="mt-1 font-mono">Bank: Cascadia Business Bank · Routing 000000000</p>
            <p className="font-mono">Account: 000-1122-3344 · Memo: {heading}</p>
          </div>
          <div className="sm:text-end">
            <p className="font-medium text-foreground">Questions?</p>
            <p className="mt-1">Reference {heading} when contacting billing@solsticearch.example.</p>
          </div>
        </footer>
      </Card>
    </section>
  );
}
