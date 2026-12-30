"use client";

import { useState } from "react";
import { UptimeBars, type UptimeDay } from "@/components/charts/uptime-bars";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type ServiceState = "operational" | "degraded" | "outage" | "maintenance";
export type StatusService = { name: string; description?: string; state: ServiceState; days: UptimeDay[] };
export type StatusIncident = { id: string; title: string; date: string; duration: string; updates: { time: string; label: string; text: string }[] };
export type StatusPageProps = {
  company?: string;
  services?: StatusService[];
  incidents?: StatusIncident[];
  checkedAt?: string;
  /** Adds the email sign-up. It says thank you once this resolves. */
  onSubscribe?: (email: string) => void | Promise<void>;
};

const labels: Record<ServiceState, { text: string; tone: "success" | "warning" | "destructive" | "brand" }> = {
  operational: { text: "Working", tone: "success" },
  degraded: { text: "Slow", tone: "warning" },
  outage: { text: "Down", tone: "destructive" },
  maintenance: { text: "Maintenance", tone: "brand" },
};
/** Sixty days ending February 24, 2027, with the given days marked. */
const history = (marks: Record<number, [UptimeDay["status"], number, string]> = {}): UptimeDay[] =>
  Array.from({ length: 60 }, (_, i) => {
    const date = new Date(Date.UTC(2026, 11, 27 + i)).toISOString().slice(0, 10);
    const mark = marks[i];
    return mark ? { date, status: mark[0], uptime: mark[1], note: mark[2] } : { date, status: "operational", uptime: 100 };
  });
const defaultServices: StatusService[] = [
  { name: "Website", description: "Dashboard and account pages", state: "operational", days: history({ 21: ["degraded", 99.1, "Slow page loads"] }) },
  { name: "API", description: "All public endpoints", state: "operational", days: history({ 21: ["outage", 96.4, "Errors on writes"], 44: ["degraded", 99.6, "High latency"] }) },
  { name: "Webhooks", description: "Event delivery", state: "degraded", days: history({ 59: ["degraded", 98.9, "Delayed delivery"] }) },
  { name: "Payouts", description: "Transfers to bank accounts", state: "operational", days: history({ 33: ["maintenance", 100, "Planned bank upgrade"] }) },
];
const defaultIncidents: StatusIncident[] = [
  {
    id: "webhooks",
    title: "Webhook deliveries are delayed",
    date: "February 24",
    duration: "Ongoing",
    updates: [
      { time: "14:20 UTC", label: "Fix in progress", text: "We are adding workers. Deliveries are about four minutes late, and none are lost." },
      { time: "13:52 UTC", label: "Cause found", text: "A burst of retries filled the queue." },
      { time: "13:40 UTC", label: "Investigating", text: "Some webhooks are arriving late." },
    ],
  },
  {
    id: "writes",
    title: "Errors when saving changes",
    date: "January 17",
    duration: "52 minutes",
    updates: [
      { time: "09:31 UTC", label: "Resolved", text: "A database replica was replaced. Every failed request can be sent again safely." },
      { time: "08:39 UTC", label: "Investigating", text: "About 4% of write requests are failing." },
    ],
  },
];

export function StatusPage({ company = "Northwind", services = defaultServices, incidents = defaultIncidents, checkedAt = "1 minute ago", onSubscribe }: StatusPageProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [open, setOpen] = useState(false);
  const worst = (["outage", "degraded", "maintenance"] as const).find((state) => services.some((service) => service.state === state));
  const affected = services.filter((service) => service.state !== "operational");
  const headline = !worst ? "Everything is working" : affected.length === 1 ? `${affected[0]!.name} ${{ outage: "is down", degraded: "is slow right now", maintenance: "is under maintenance" }[worst]}` : `${affected.length} services need attention`;
  const [busy, setBusy] = useState(false);
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-14 px-4 py-6 text-sm sm:px-6 sm:py-10">
      <header className="flex flex-col gap-12 sm:gap-16">
        <div className="flex items-center justify-between gap-4">
          <p className="font-medium">{company} status</p>
          {onSubscribe ? <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button variant="outline" size="sm" />}>Get updates</DialogTrigger>
            <DialogContent className="max-w-sm">
              <form
                method="post"
                noValidate
                onSubmit={async (event) => {
                  event.preventDefault();
                  if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter an email address, such as name@example.com.");
                  setBusy(true);
                  try {
                    await onSubscribe(email);
                    setOpen(false);
                  } catch {
                    setError("That did not work. Try again in a minute.");
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <DialogHeader>
                  <DialogTitle>Get updates by email</DialogTitle>
                  <DialogDescription>We write only when something breaks and when it is fixed.</DialogDescription>
                </DialogHeader>
                <DialogBody>
                  <Field label="Email" error={error}>
                    <Input type="email" autoComplete="email" value={email} onValueChange={(next) => { setEmail(next); setError(undefined); }} />
                  </Field>
                </DialogBody>
                <DialogFooter>
                  <Button type="submit" loading={busy}>Subscribe</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog> : null}
        </div>
        <div>
          <h1 className="text-4xl/[1.05] font-medium tracking-[-0.035em] text-balance sm:text-5xl/[1.05]">{headline}</h1>
          <p className="mt-4 flex items-center gap-2.5 text-base text-muted-foreground">
            <span aria-hidden className={cn("size-2.5 rounded-full", !worst ? "bg-success" : worst === "outage" ? "bg-destructive" : worst === "maintenance" ? "bg-brand" : "bg-chart-3")} />
            Checked {checkedAt}
          </p>
        </div>
      </header>
      <section aria-label="Services">
        <ul className="border-t border-foreground">
          {services.map((service) => (
            <li key={service.name} className="min-w-0 border-b border-border py-6">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-medium">{service.name}</h2>
                  {service.description ? <p className="text-[13px] text-muted-foreground">{service.description}</p> : null}
                </div>
                <Badge tone={labels[service.state].tone} dot>{labels[service.state].text}</Badge>
              </div>
              <UptimeBars label={`${service.name} uptime`} data={service.days} height={58} startLabel="60 days ago" endLabel="Today" />
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="incidents">
        <h2 id="incidents" className="mb-6 text-xl font-medium tracking-tight">What happened</h2>
        <div className="grid gap-10">
          {incidents.map((incident) => (
            <article key={incident.id} className="grid gap-x-8 gap-y-5 border-t border-border pt-6 sm:grid-cols-[10rem_minmax(0,1fr)]">
              <p>
                {incident.date}
                <span className="block text-muted-foreground">{incident.duration}</span>
              </p>
              <div>
                <h3 className="text-base font-medium">{incident.title}</h3>
                <ol className="mt-4 grid gap-4">
                  {incident.updates.map((update) => (
                    <li key={update.time}>
                      <p className="flex items-baseline justify-between gap-4">
                        <span className="font-medium">{update.label}</span>
                        <span className="text-[13px] text-muted-foreground tabular-nums">{update.time}</span>
                      </p>
                      <p className="mt-0.5 text-pretty text-muted-foreground">{update.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
