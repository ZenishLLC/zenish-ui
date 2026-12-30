"use client";

import { CheckIcon, TriangleAlertIcon, WrenchIcon } from "lucide-react";
import { useState } from "react";
import { UptimeBars, type UptimeDay } from "@/components/charts/uptime-bars";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Timeline } from "@/components/ui/timeline";
import { cn } from "@/lib/utils";

export type ServiceState = "operational" | "degraded" | "outage" | "maintenance";
export type StatusService = { name: string; description?: string; state: ServiceState; days: UptimeDay[] };
export type StatusIncident = { id: string; title: string; date: string; duration: string; updates: { time: string; label: string; text: string; tone?: "success" | "warning" | "brand" }[] };
export type StatusPageProps = {
  company?: string;
  services?: StatusService[];
  incidents?: StatusIncident[];
  checkedAt?: string;
  onSubscribe?: (email: string) => void;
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
      { time: "14:20 UTC", label: "Fix in progress", text: "We are adding workers. Deliveries are about four minutes late, and none are lost.", tone: "brand" },
      { time: "13:52 UTC", label: "Cause found", text: "A burst of retries filled the queue.", tone: "warning" },
      { time: "13:40 UTC", label: "Investigating", text: "Some webhooks are arriving late.", tone: "warning" },
    ],
  },
  {
    id: "writes",
    title: "Errors when saving changes",
    date: "January 17",
    duration: "52 minutes",
    updates: [
      { time: "09:31 UTC", label: "Resolved", text: "A database replica was replaced. Every failed request can be sent again safely.", tone: "success" },
      { time: "08:39 UTC", label: "Investigating", text: "About 4% of write requests are failing.", tone: "warning" },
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
  const Icon = !worst ? CheckIcon : worst === "maintenance" ? WrenchIcon : TriangleAlertIcon;
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-10 sm:py-16">
      <header className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <p className="font-medium">{company} status</p>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button variant="outline" size="sm" />}>Get updates</DialogTrigger>
            <DialogContent className="max-w-sm">
              <form
                method="post"
                noValidate
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter an email address, such as name@example.com.");
                  onSubscribe?.(email);
                  setOpen(false);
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
                  <Button type="submit">Subscribe</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        <div className="flex items-center gap-4">
          <span className={cn("grid size-12 shrink-0 place-items-center rounded-full [&_svg]:size-6", !worst ? "bg-success/12 text-success" : worst === "outage" ? "bg-destructive/12 text-destructive" : worst === "maintenance" ? "bg-brand/11 text-brand" : "bg-warning/14 text-warning")}>
            <Icon aria-hidden />
          </span>
          <div>
            <h1 className="text-2xl font-medium tracking-tight text-balance">{headline}</h1>
            <p className="text-muted-foreground">Checked {checkedAt}</p>
          </div>
        </div>
      </header>
      <section aria-label="Services">
        <Card className="divide-y divide-border">
          {services.map((service) => (
            <div key={service.name} className="min-w-0 p-4 sm:p-5">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-medium">{service.name}</h2>
                  {service.description ? <p className="text-[13px] text-muted-foreground">{service.description}</p> : null}
                </div>
                <Badge tone={labels[service.state].tone} dot>{labels[service.state].text}</Badge>
              </div>
              <UptimeBars label={`${service.name} uptime`} data={service.days} height={34} startLabel="60 days ago" endLabel="Today" />
            </div>
          ))}
        </Card>
      </section>
      <section aria-labelledby="incidents">
        <h2 id="incidents" className="mb-6 text-lg font-medium tracking-tight">Incidents</h2>
        <div className="flex flex-col gap-10">
          {incidents.map((incident) => (
            <article key={incident.id}>
              <h3 className="font-medium">{incident.title}</h3>
              <p className="mb-4 text-[13px] text-muted-foreground">{incident.date} · {incident.duration}</p>
              <Timeline events={incident.updates.map((update) => ({ id: update.time, time: update.time, tone: update.tone, title: <span className="font-medium">{update.label}</span>, content: <p className="-mt-1.5 text-pretty text-muted-foreground">{update.text}</p> }))} />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
