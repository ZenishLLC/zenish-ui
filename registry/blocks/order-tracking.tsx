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

const routeNodes = [
  { label: "Portland", code: "PDX", x: 58, y: 124, state: "done" as const },
  { label: "Olympia", code: "OLY", x: 186, y: 92, state: "done" as const },
  { label: "Tacoma", code: "TAC", x: 314, y: 74, state: "current" as const },
  { label: "Seattle", code: "SEA", x: 442, y: 44, state: "upcoming" as const },
];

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
          <svg
            role="img"
            aria-label="Schematic parcel route from Portland through Olympia and Tacoma to Seattle"
            viewBox="0 0 500 165"
            className="h-44 w-full rounded-2xl border border-border bg-tray/70"
            fill="none"
          >
            {/* Subtle background grid */}
            {[40, 82, 124].map((y) => (
              <line key={y} x1="0" y1={y} x2="500" y2={y} stroke="var(--border)" strokeDasharray="3 4" />
            ))}
            {/* Completed leg */}
            <path d="M58 124 Q122 106 186 92 T314 74" stroke="var(--brand)" strokeWidth="3" strokeLinecap="round" />
            {/* Remaining leg */}
            <path d="M314 74 Q378 62 442 44" stroke="var(--muted-foreground)" strokeOpacity="0.45" strokeWidth="2.5" strokeDasharray="6 6" strokeLinecap="round" />
            {/* Stop markers */}
            {routeNodes.map((node) => (
              <g key={node.code}>
                {node.state === "current" ? <circle cx={node.x} cy={node.y} r="14" fill="var(--brand)" opacity="0.16" /> : null}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={node.state === "current" ? 6 : 4.5}
                  fill={node.state === "upcoming" ? "var(--card)" : "var(--brand)"}
                  stroke={node.state === "upcoming" ? "var(--muted-foreground)" : "var(--brand)"}
                  strokeWidth="2"
                />
                <text x={node.x} y={node.y + 22} textAnchor="middle" fill="var(--foreground)" fontSize="11" fontWeight="500">
                  {node.label}
                </text>
                <text x={node.x} y={node.y - 12} textAnchor="middle" fill="var(--muted-foreground)" fontSize="9.5" fontFamily="ui-monospace, monospace">
                  {node.code}
                </text>
              </g>
            ))}
          </svg>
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
                  <p className="mt-0.5 text-muted-foreground">412 Ballard Ave NW, Apt 4B, Seattle, WA 98107</p>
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
