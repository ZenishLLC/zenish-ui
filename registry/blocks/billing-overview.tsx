"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { CheckIcon, CreditCardIcon, DownloadIcon, ReceiptIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Stat } from "@/components/ui/stat";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type BillingInvoice = {
  id: string;
  date: string;
  description: string;
  amount: string;
  status: "Paid" | "Open" | "Void";
  url?: string;
};
export type BillingMeter = {
  label: string;
  used: number;
  limit: number;
  unit: string;
};
export type BillingOverviewProps = Omit<
  ComponentProps<"section">,
  "heading" | "plan" | "renewal" | "seats" | "limit" | "href" | "invoices"
> & {
  heading?: string;
  workspace?: string;
  plan?: string;
  renewal?: string;
  seats?: number;
  limit?: number;
  href?: string;
  invoices?: BillingInvoice[] | [string, string, string][];
  meters?: BillingMeter[];
  onPlanChange?: (planId: string, interval: "monthly" | "yearly") => void;
};

const plans = [
  { id: "starter", name: "Starter", monthly: 49, yearly: 39, seats: 5, summary: "Core workspaces, 100K API requests, 25 GB storage." },
  { id: "scale", name: "Scale", monthly: 149, yearly: 119, seats: 12, summary: "12 seats, 500K API requests, SSO, priority webhooks." },
  { id: "enterprise", name: "Enterprise", monthly: 399, yearly: 329, seats: 40, summary: "Dedicated region, audit exports, custom SLA." },
] as const;

const defaultMeters: BillingMeter[] = [
  { label: "Team seats", used: 9, limit: 12, unit: "seats" },
  { label: "API requests", used: 412, limit: 500, unit: "K calls" },
  { label: "Build minutes", used: 1840, limit: 2000, unit: "min" },
  { label: "Object storage", used: 68, limit: 100, unit: "GB" },
];

const spendHistory = [
  { month: "Sep", base: 149, usage: 18 },
  { month: "Oct", base: 149, usage: 26 },
  { month: "Nov", base: 149, usage: 34 },
  { month: "Dec", base: 149, usage: 22 },
  { month: "Jan", base: 149, usage: 41 },
  { month: "Feb", base: 149, usage: 29 },
];

const defaultInvoices: BillingInvoice[] = [
  { id: "INV-2027-02", date: "Feb 1, 2027", description: "Scale plan + metered overage", amount: "$178.00", status: "Paid" },
  { id: "INV-2027-01", date: "Jan 1, 2027", description: "Scale plan + metered overage", amount: "$190.00", status: "Paid" },
  { id: "INV-2026-12", date: "Dec 1, 2026", description: "Scale plan + metered overage", amount: "$171.00", status: "Paid" },
  { id: "INV-2026-11", date: "Nov 1, 2026", description: "Scale plan + metered overage", amount: "$183.00", status: "Paid" },
  { id: "INV-2026-10", date: "Oct 1, 2026", description: "Scale plan + metered overage", amount: "$175.00", status: "Paid" },
  { id: "INV-2026-09", date: "Sep 1, 2026", description: "Scale plan + metered overage", amount: "$167.00", status: "Paid" },
];

const statusTone = { Paid: "success", Open: "warning", Void: "neutral" } as const;

export function BillingOverview({
  heading = "Billing and usage",
  workspace = "Vesper Cloud",
  plan = "Scale",
  renewal = "Mar 1, 2027",
  seats,
  limit,
  invoices: providedInvoices,
  meters: providedMeters,
  onPlanChange,
  className,
  ...rest
}: BillingOverviewProps) {
  const [activePlan, setActivePlan] = useState(plan);
  const [interval, setInterval] = useState<"monthly" | "yearly">("monthly");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pickedPlan, setPickedPlan] = useState("scale");
  const [notice, setNotice] = useState("");

  const currentPlanObj = plans.find((p) => p.name.toLowerCase() === activePlan.toLowerCase()) ?? plans[1];
  const price = interval === "yearly" ? currentPlanObj.yearly : currentPlanObj.monthly;

  const meters = providedMeters ?? (seats !== undefined && limit !== undefined
    ? [{ label: "Team seats", used: seats, limit, unit: "seats" }, ...defaultMeters.slice(1)]
    : defaultMeters);

  const invoiceRows: BillingInvoice[] = providedInvoices
    ? providedInvoices.map((entry, idx) =>
        Array.isArray(entry)
          ? { id: `INV-${idx + 1}`, date: entry[0], description: `${activePlan} subscription`, amount: entry[1], status: "Paid", url: entry[2] }
          : entry,
      )
    : defaultInvoices;

  function confirmPlan() {
    const next = plans.find((p) => p.id === pickedPlan);
    if (!next) return;
    setActivePlan(next.name);
    onPlanChange?.(next.id, interval);
    setDialogOpen(false);
    setNotice(`Switched workspace to ${next.name} (${interval}).`);
  }

  return (
    <section
      data-slot="billing-overview"
      className={cn("mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <p role="status" className="sr-only">
        {notice}
      </p>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">{workspace} · Subscription, metered usage and invoice history.</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger render={<Button />}>Change plan</DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Choose a plan</DialogTitle>
              <DialogDescription>Changes prorate automatically on your next statement.</DialogDescription>
            </DialogHeader>
            <DialogBody>
              <SegmentedControl
                size="sm"
                aria-label="Billing interval"
                value={interval}
                onValueChange={(next) => setInterval(next as "monthly" | "yearly")}
                options={[
                  { value: "monthly", label: "Monthly" },
                  { value: "yearly", label: "Yearly (save 20%)" },
                ]}
              />
              <RadioGroup aria-label="Plan tier" value={pickedPlan} onValueChange={(next) => setPickedPlan(next as typeof pickedPlan)} className="flex flex-col gap-2">
                {plans.map((tier) => {
                  const chosen = pickedPlan === tier.id;
                  const amount = interval === "yearly" ? tier.yearly : tier.monthly;
                  return (
                    <Radio.Root
                      key={tier.id}
                      value={tier.id}
                      className={cn(
                        "flex items-start justify-between gap-3 rounded-xl border p-3.5 text-start transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
                        chosen ? "border-brand bg-brand/5 shadow-[0_0_0_1px_var(--brand)]" : "border-border bg-card hover:border-foreground/20",
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{tier.name}</span>
                          {tier.name === activePlan ? <Badge size="sm" tone="brand">Current</Badge> : null}
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">{tier.summary}</p>
                      </div>
                      <div className="shrink-0 text-end tabular-nums">
                        <span className="text-base font-medium">${amount}</span>
                        <span className="block text-[11px] text-muted-foreground">/ month</span>
                      </div>
                    </Radio.Root>
                  );
                })}
              </RadioGroup>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="button" onClick={confirmPlan}>
                <CheckIcon /> Confirm plan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      {/* Top row: plan + payment method */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {activePlan} plan
              <Badge tone="success" dot>Active</Badge>
            </CardTitle>
            <CardDescription>Billed {interval} · Renews {renewal}</CardDescription>
            <CardAction>
              <span className="text-2xl font-medium tracking-tight tabular-nums">${price}</span>
              <span className="text-xs text-muted-foreground">/ mo</span>
            </CardAction>
          </CardHeader>
          <CardContent className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
            {meters.map((meter) => {
              const pct = meter.limit ? Math.min(100, (meter.used / meter.limit) * 100) : 0;
              return (
                <Progress
                  key={meter.label}
                  label={meter.label}
                  value={pct}
                  valueLabel={`${meter.used.toLocaleString("en-US")} / ${meter.limit.toLocaleString("en-US")} ${meter.unit}`}
                  tone={pct >= 90 ? "warning" : "brand"}
                />
              );
            })}
          </CardContent>
          <CardFooter>Meters reset with each statement. Extra usage is billed at the end of the month.</CardFooter>
        </Card>

        <Card variant="tray" className="justify-between">
          <CardHeader className="px-3 pt-2.5 pb-2">
            <CardTitle>Payment method</CardTitle>
          </CardHeader>
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex items-center gap-3 rounded-[calc(var(--radius-2xl)-4px)] border border-border bg-card p-3.5 shadow-xs">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tray text-foreground">
                <CreditCardIcon className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">Visa ending in 4242</p>
                <p className="text-xs text-muted-foreground tabular-nums">Expires 09/2029 · Default</p>
              </div>
              <Button variant="outline" size="xs" onClick={() => setNotice("Card update flow opened.")}>
                Edit
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-[calc(var(--radius-2xl)-4px)] border border-border bg-card p-3.5 shadow-xs">
              <Stat label="Next estimate" value="$178.00" />
              <Stat label="Last 6 months" value="$1,064" />
            </div>
            <p className="px-2 pb-1 text-xs text-muted-foreground">Receipts sent to finance@vespercloud.example</p>
          </div>
        </Card>
      </div>

      {/* Spend chart + Invoices */}
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Monthly spend</CardTitle>
            <CardDescription>Base plan and metered usage</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChart
              label="Monthly spend"
              data={spendHistory}
              index="month"
              series={[
                { key: "base", label: "Base plan", color: "var(--chart-1)" },
                { key: "usage", label: "Usage", color: "var(--chart-2)" },
              ]}
              format="currency"
              height={224}
            />
          </CardContent>
        </Card>

        <Card className="min-w-0 overflow-hidden">
          <CardHeader>
            <CardTitle>Invoices</CardTitle>
            <CardDescription>Receipts for the last six billing cycles.</CardDescription>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead className="hidden sm:table-cell">Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead numeric>Amount</TableHead>
                <TableHead className="w-24 text-end">Receipt</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoiceRows.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <ReceiptIcon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                      <div className="min-w-0">
                        <span className="block font-medium tabular-nums">{inv.id}</span>
                        <span className="block text-xs text-muted-foreground sm:hidden">{inv.date}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground tabular-nums sm:table-cell">{inv.date}</TableCell>
                  <TableCell>
                    <Badge tone={statusTone[inv.status]} dot>{inv.status}</Badge>
                  </TableCell>
                  <TableCell numeric className="font-medium">{inv.amount}</TableCell>
                  <TableCell className="text-end">
                    <Button
                      variant="ghost"
                      size="xs"
                      aria-label={`Download PDF ${inv.id}`}
                      onClick={() => setNotice(`Downloaded ${inv.id}.pdf`)}
                    >
                      <DownloadIcon /> PDF
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </section>
  );
}
