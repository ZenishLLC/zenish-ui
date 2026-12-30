"use client";

import { type ComponentProps, useState } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { RadioGroup } from "@/components/ui/radio-group";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type BillingInvoice = { id: string; date: string; amount: string; status: "Paid" | "Open" | "Void"; /** Link to the PDF. */ url?: string };
export type BillingMeter = { label: string; used: number; limit: number; unit?: string };
export type BillingPlan = { id: string; name: string; monthly: number; yearly: number; summary: string };
export type BillingSpend = { month: string; plan: number; extra: number };

export type BillingOverviewProps = ComponentProps<"section"> & {
  heading?: string;
  plan?: string;
  plans?: BillingPlan[];
  renewal?: string;
  /** What the next bill will be, more or less. */
  estimate?: string;
  /** How it is paid, such as "Visa ending in 4242". */
  payment?: string;
  /** Page where the card can be changed. */
  href?: string;
  seats?: number;
  limit?: number;
  meters?: BillingMeter[];
  spend?: BillingSpend[];
  invoices?: BillingInvoice[] | [date: string, amount: string, url: string][];
  /** Changes the plan on your server. Throw when it fails. Leave out to hide the button. */
  onPlanChange?: (planId: string, interval: "monthly" | "yearly") => void | Promise<void>;
};

const defaultPlans: BillingPlan[] = [
  { id: "starter", name: "Starter", monthly: 49, yearly: 39, summary: "5 people and 100 invoices a month" },
  { id: "scale", name: "Scale", monthly: 149, yearly: 119, summary: "12 people and 500 invoices a month" },
  { id: "enterprise", name: "Enterprise", monthly: 399, yearly: 319, summary: "40 people, no invoice limit and phone support" },
];
const defaultMeters: BillingMeter[] = [
  { label: "People", used: 9, limit: 12 },
  { label: "Invoices sent", used: 412, limit: 500 },
  { label: "Payment reminders", used: 1840, limit: 2000 },
  { label: "File storage", used: 68, limit: 100, unit: "GB" },
];
const defaultSpend: BillingSpend[] = [
  { month: "Sep", plan: 149, extra: 18 },
  { month: "Oct", plan: 149, extra: 26 },
  { month: "Nov", plan: 149, extra: 34 },
  { month: "Dec", plan: 149, extra: 22 },
  { month: "Jan", plan: 149, extra: 41 },
  { month: "Feb", plan: 149, extra: 29 },
];
const defaultInvoices: BillingInvoice[] = [
  { id: "2027-02", date: "Feb 1, 2027", amount: "$178.00", status: "Open", url: "#invoice-2027-02" },
  { id: "2027-01", date: "Jan 1, 2027", amount: "$190.00", status: "Paid", url: "#invoice-2027-01" },
  { id: "2026-12", date: "Dec 1, 2026", amount: "$171.00", status: "Paid", url: "#invoice-2026-12" },
  { id: "2026-11", date: "Nov 1, 2026", amount: "$183.00", status: "Paid", url: "#invoice-2026-11" },
  { id: "2026-10", date: "Oct 1, 2026", amount: "$175.00", status: "Paid", url: "#invoice-2026-10" },
  { id: "2026-09", date: "Sep 1, 2026", amount: "$167.00", status: "Paid", url: "#invoice-2026-09" },
];
const tones = { Paid: "success", Open: "warning", Void: "neutral" } as const;

export function BillingOverview({
  heading = "Billing",
  plan = "Scale",
  plans = defaultPlans,
  renewal = "March 1",
  estimate = "$178",
  payment = "Visa ending in 4242",
  href = "#payment",
  seats,
  limit,
  meters: given = defaultMeters,
  spend = defaultSpend,
  invoices = defaultInvoices,
  onPlanChange,
  className,
  ...rest
}: BillingOverviewProps) {
  const [active, setActive] = useState(plan);
  const [interval, setInterval] = useState<"monthly" | "yearly">("monthly");
  const current = plans.find((item) => item.name.toLowerCase() === active.toLowerCase()) ?? plans[0];
  const [picked, setPicked] = useState(current?.id ?? "");
  const [draft, setDraft] = useState(interval);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const meters = seats !== undefined && limit !== undefined ? [{ label: "People", used: seats, limit }, ...given.slice(1)] : given;
  const rows = invoices.map((item): BillingInvoice => (Array.isArray(item) ? { id: item[0], date: item[0], amount: item[1], status: "Paid", url: item[2] } : item));

  async function confirm() {
    const next = plans.find((item) => item.id === picked);
    if (!next || busy) return;
    setBusy(true);
    setError("");
    try {
      await onPlanChange?.(next.id, draft);
      setActive(next.name);
      setInterval(draft);
      setOpen(false);
      setNotice(`You are now on the ${next.name} plan.`);
    } catch {
      setError("Your plan was not changed. Try again in a minute.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section data-slot="billing-overview" className={cn("mx-auto w-full max-w-5xl px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10", className)} {...rest}>
      <p role="status" className="sr-only">{notice}</p>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
        {onPlanChange ? (
          <Dialog
            open={open}
            onOpenChange={(next) => {
              setOpen(next);
              setPicked(current?.id ?? "");
              setDraft(interval);
              setError("");
            }}
          >
            <DialogTrigger render={<Button />}>Change plan</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Choose a plan</DialogTitle>
                <DialogDescription>You pay only for the days left this month.</DialogDescription>
              </DialogHeader>
              <DialogBody>
                <SegmentedControl
                  fill
                  aria-label="Pay"
                  value={draft}
                  onValueChange={setDraft}
                  options={[
                    { value: "monthly", label: "Monthly" },
                    { value: "yearly", label: "Yearly, 20% less" },
                  ]}
                />
                <RadioGroup
                  aria-label="Plan"
                  variant="cards"
                  value={picked}
                  onValueChange={setPicked}
                  options={plans.map((item) => ({ value: item.id, label: item === current ? `${item.name}, your plan` : item.name, description: item.summary, trailing: <span className="font-medium">${item[draft]}</span> }))}
                />
                {error ? <p role="alert" className="text-[13px] text-destructive">{error}</p> : null}
              </DialogBody>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button loading={busy} onClick={() => void confirm()}>Confirm plan</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        ) : null}
      </header>

      <div className="mt-6 grid gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>{current?.name} plan</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="flex items-baseline gap-1.5">
              <span className="text-4xl font-medium tracking-[-0.03em] tabular-nums">${current?.[interval]}</span>
              <span className="text-muted-foreground">a month</span>
            </p>
            <p className="mt-3 text-pretty text-muted-foreground">
              Renews on {renewal}. With extras, the next bill will be about <span className="font-medium text-foreground tabular-nums">{estimate}</span>.
            </p>
          </CardContent>
          <CardFooter className="justify-between text-foreground">
            {payment}
            <ButtonLink href={href} variant="ghost" size="sm" className="-me-2.5">Change card</ButtonLink>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Used this month</CardTitle>
          </CardHeader>
          <CardContent className="grid flex-1 content-around gap-x-10 gap-y-6 sm:grid-cols-2">
            {meters.map((meter) => {
              const share = meter.limit ? Math.min(100, (meter.used / meter.limit) * 100) : 0;
              return (
                <Progress
                  key={meter.label}
                  label={meter.label}
                  value={share}
                  valueLabel={`${meter.used.toLocaleString("en-US")} of ${meter.limit.toLocaleString("en-US")}${meter.unit ? ` ${meter.unit}` : ""}`}
                  tone={share >= 90 ? "warning" : "ink"}
                />
              );
            })}
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>What you paid</CardTitle>
          </CardHeader>
          <CardContent>
            <BarChart
              label="What you paid each month"
              data={spend}
              index="month"
              layout="stacked"
              series={[
                { key: "plan", label: "Plan" },
                { key: "extra", label: "Extras" },
              ]}
              format="currency"
              height={236}
            />
          </CardContent>
        </Card>

        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="pb-1.5">
            <CardTitle>Invoices</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead numeric>Amount</TableHead>
                <TableHead className="w-20"><span className="sr-only">File</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="tabular-nums">{item.date}</TableCell>
                  <TableCell>
                    <Badge dot tone={tones[item.status]}>{item.status}</Badge>
                  </TableCell>
                  <TableCell numeric>{item.amount}</TableCell>
                  <TableCell className="text-end">
                    {item.url ? <ButtonLink href={item.url} variant="ghost" size="sm" className="-me-2.5" aria-label={`PDF of the ${item.date} invoice`}>PDF</ButtonLink> : null}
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
