"use client";

import { BellIcon, MapPinIcon, PackageIcon, TruckIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { Stepper } from "@/components/ui/stepper";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export type OrderTrackingProps = Omit<ComponentProps<"section">, "heading" | "tracking" | "steps" | "active"> & {
  heading?: string;
  carrier?: string;
  tracking?: string;
  eta?: string;
  steps?: [string, string][];
  active?: number;
};

const defaultSteps: [string, string][] = [
  ["Order confirmed", "May 12, 09:14 · Marlow Kitchen, Portland OR"],
  ["Packed and weighed", "May 12, 16:40 · 1.8 kg · Portland fulfillment"],
  ["Departed regional hub", "May 13, 04:22 · Olympia sort facility"],
  ["Arrived at local depot", "May 14, 07:15 · Tacoma delivery hub"],
  ["Out for delivery", "Expected May 15 · 13:00 – 17:00 Pacific"],
];

/** Positions are percentages, so labels keep their size when the map narrows. */
const routeNodes = [
  { label: "Portland", x: 11, y: 74, state: "done" },
  { label: "Olympia", x: 37, y: 54, state: "done" },
  { label: "Tacoma", x: 63, y: 42, state: "current" },
  { label: "Seattle", x: 89, y: 24, state: "upcoming" },
] as const;

export function OrderTracking({
  heading = "Order #MK-4821",
  carrier = "Cascadia Parcel",
  tracking = "CP-8421-9034-US",
  eta = "Tomorrow, 13:00 – 17:00",
  steps = defaultSteps,
  active = 3,
  className,
  ...rest
}: OrderTrackingProps) {
  const [alerts, setAlerts] = useState(true);

  return (
    <section
      data-slot="order-tracking"
      className={cn("mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
            <Badge tone="brand" dot="pulse">In transit</Badge>
          </div>
          <p className="mt-1 text-muted-foreground">Estimated arrival: <span className="font-medium text-foreground">{eta}</span></p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs shadow-2xs">
          <TruckIcon className="size-4 text-muted-foreground" aria-hidden />
          <span className="text-muted-foreground">{carrier}</span>
          <code className="font-mono font-medium">{tracking}</code>
          <CopyButton value={tracking} aria-label="Copy tracking number" />
        </div>
      </header>

      {/* Drawn transit route visualization */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Shipment route</CardTitle>
          <CardDescription>Portland, OR to Seattle, WA · 42 miles remaining</CardDescription>
          <div data-slot="card-action">
            <Badge tone="outline">4 of 5 milestones</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div role="img" aria-label="Route from Portland through Olympia and Tacoma to Seattle. The parcel is in Tacoma." className="relative h-44 w-full overflow-hidden rounded-xl border border-border bg-tray/70">
            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full [&>*]:[vector-effect:non-scaling-stroke]" fill="none" strokeLinecap="round">
              {[25, 50, 75].map((y) => (
                <path key={y} d={`M0 ${y}H100`} stroke="var(--border)" strokeDasharray="3 5" />
              ))}
              <path d="M11 74 C20 68 28 57 37 54 S54 45 63 42" stroke="var(--brand)" strokeWidth="3" />
              <path d="M63 42 C72 38 80 28 89 24" stroke="var(--muted-foreground)" strokeOpacity="0.5" strokeWidth="2.5" strokeDasharray="6 7" />
            </svg>
            {routeNodes.map((node) => (
              <span key={node.label} aria-hidden style={{ left: `${node.x}%`, top: `${node.y}%` }} className="absolute grid -translate-1/2 place-items-center">
                {node.state === "current" ? <span className="absolute size-7 rounded-full bg-brand/18 motion-safe:animate-pulse" /> : null}
                <span className={cn("relative size-2.5 rounded-full", node.state === "current" && "size-3.5 ring-2 ring-card", node.state === "upcoming" ? "border-2 border-muted-foreground bg-card" : "bg-brand")} />
                <span className={cn("absolute top-full mt-2 text-xs whitespace-nowrap", node.state === "current" ? "font-medium" : "text-muted-foreground")}>{node.label}</span>
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Timeline + Shipment metadata */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card className="p-5 sm:p-6">
          <h2 className="mb-5 text-sm font-medium">Delivery timeline</h2>
          <Stepper
            orientation="vertical"
            current={active}
            steps={steps.map(([title, description]) => ({ title, description }))}
          />
        </Card>

        <aside className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PackageIcon className="size-4 text-muted-foreground" aria-hidden />
                Package contents
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-xs">
              <div className="flex justify-between gap-2">
                <span className="font-medium">No. 4 Gooseneck Kettle (0.9 L)</span>
                <span className="text-muted-foreground tabular-nums">× 1</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="font-medium">Stoneware espresso cup set</span>
                <span className="text-muted-foreground tabular-nums">× 1</span>
              </div>
              <dl className="grid grid-cols-2 gap-y-2 border-t border-border pt-3">
                <dt className="text-muted-foreground">Weight</dt>
                <dd className="text-end font-medium tabular-nums">1.8 kg</dd>
                <dt className="text-muted-foreground">Signature</dt>
                <dd className="text-end font-medium">Not required</dd>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col gap-3 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPinIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                <div>
                  <p className="font-medium text-foreground">Destination</p>
                  <p className="mt-0.5 text-muted-foreground">412 Fernhollow Lane, Apt 4B, Seattle, WA 98107</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <BellIcon className="size-3.5 text-muted-foreground" aria-hidden />
                  Delivery alerts
                </span>
                <Switch aria-label="Delivery alerts" checked={alerts} onCheckedChange={setAlerts} />
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </section>
  );
}
