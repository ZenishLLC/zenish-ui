"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { CopyButton } from "@/components/ui/copy-button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export type TrackingStep = { title: string; place?: string; time: string };

export type OrderTrackingProps = Omit<ComponentProps<"section">, "children"> & {
  /** When it arrives. This is what people came to find out. */
  heading?: string;
  message?: string;
  /** Newest first. The first one is where the parcel is now. */
  steps?: TrackingStep[];
  tracking?: { carrier: string; number: string };
  facts?: { label: string; value: ReactNode }[];
  /** A map or picture beside the steps. */
  map?: ReactNode;
  /** Adds a switch for text messages. It waits for this, and turns back if it fails. */
  onAlertsChange?: (on: boolean) => void | Promise<void>;
};

const cities = [
  { name: "Portland", x: 214, y: 436 },
  { name: "Olympia", x: 172, y: 268 },
  { name: "Tacoma", x: 218, y: 204 },
  { name: "Seattle", x: 232, y: 112 },
];

/** Drawn for this page: ocean on the left, a long inlet from the north, one river. */
function RouteMap() {
  return (
    <svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A map of the route from Portland to Seattle. The parcel is in Tacoma." className="size-full bg-tray" fill="none">
      <g className="fill-chart-2/18">
        <path d="M0 0h74c-8 34 6 58 2 92s-24 56-16 96 16 60 8 104 4 62-8 100-18 84-16 128H0Z" />
        <path d="M118 0c14 26 44 34 56 60s-2 50 8 76 24 40 18 66-10 34-22 52c-10-10-12-22-8-34s4-28-8-44-22-40-22-66-28-60-46-110Z" />
        <path d="M196 0c-6 30 4 52-2 84s2 40 6 58 4 34 14 50c8-18 6-36 2-54s8-44 2-70 6-44 2-68Z" />
      </g>
      <path d="M400 410c-54 8-92-10-126 8s-62 4-92-22-60-33-98-33" className="stroke-chart-2/18" strokeWidth="9" />
      <g className="stroke-foreground/8" strokeWidth="1.5">
        <path d="M322 222c14-22 46-18 50 6s-20 44-42 34-18-26-8-40Z" />
        <path d="M331 228c9-13 28-10 31 5s-13 27-26 21-11-16-5-26Z" />
        <path d="M340 234c5-7 14-5 15 3s-7 13-13 10-5-8-2-13Z" />
        <path d="M306 336c10-14 34-12 38 4s-14 30-30 24-14-18-8-28Z" />
        <path d="M315 341c5-8 18-7 20 2s-7 16-16 13-7-10-4-15Z" />
      </g>
      <path d="M214 436c-4-34-22-50-26-82s-22-54-16-86 38-38 46-64" className="stroke-foreground" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M218 204c8-30 4-60 14-92" className="stroke-foreground/45" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="0.1 7" />
      {cities.map((city, i) => {
        const now = i === cities.length - 2;
        const ahead = i === cities.length - 1;
        return (
          <g key={city.name}>
            {now ? <circle cx={city.x} cy={city.y} r="15" className="origin-center fill-brand/20 [transform-box:fill-box] motion-safe:animate-pulse" /> : null}
            <circle cx={city.x} cy={city.y} r={now ? 7 : 4.5} className={cn("stroke-card", now ? "fill-brand" : ahead ? "fill-muted-foreground" : "fill-foreground")} strokeWidth="2.5" />
            <text x={city.x + 20} y={city.y + 4.5} className={cn("text-[13px]", now ? "fill-foreground font-medium" : "fill-muted-foreground")}>
              {city.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function OrderTracking({
  heading = "Arriving tomorrow, between 1 and 5 PM",
  message = "Your parcel is in Tacoma, one stop from you. It goes out for delivery in the morning.",
  steps = [
    { title: "In Tacoma", place: "Delivery depot", time: "Today, 7:15 AM" },
    { title: "Left Olympia", place: "Sorting center", time: "Yesterday, 4:22 AM" },
    { title: "Packed and picked up", place: "Marlow Kitchen, Portland", time: "May 12, 4:40 PM" },
    { title: "Order placed", time: "May 12, 9:14 AM" },
  ],
  tracking = { carrier: "Cascadia Parcel", number: "CP84219034US" },
  facts = [
    { label: "Inside", value: "Gooseneck kettle, espresso cup set" },
    { label: "Going to", value: "412 Fernhollow Lane, Apt 4B, Seattle" },
    { label: "Signature", value: "Not needed" },
  ],
  map = <RouteMap />,
  onAlertsChange,
  className,
  ...props
}: OrderTrackingProps) {
  const [alerts, setAlerts] = useState(false);
  const [failed, setFailed] = useState(false);

  async function changeAlerts(on: boolean) {
    setAlerts(on);
    setFailed(false);
    try {
      await onAlertsChange?.(on);
    } catch {
      setAlerts(!on);
      setFailed(true);
    }
  }

  return (
    <section data-slot="order-tracking" className={cn("mx-auto grid w-full max-w-5xl gap-x-16 gap-y-10 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]", className)} {...props}>
      <div>
        <h1 className="max-w-md text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{heading}</h1>
        <p className="mt-4 max-w-md text-base/7 text-pretty text-muted-foreground">{message}</p>
        <ol className="mt-10">
          {steps.map((step, i) => (
            <li key={step.title} aria-current={i === 0 ? "step" : undefined} className="group/step relative grid grid-cols-[1rem_minmax(0,1fr)_auto] gap-x-3.5 pb-6 last:pb-0">
              <span aria-hidden className="absolute start-[7.5px] top-5 -bottom-1 w-px bg-border group-last/step:hidden" />
              <span aria-hidden className={cn("mt-1.5 size-2 justify-self-center rounded-full", i === 0 ? "bg-brand ring-4 ring-brand/16" : "bg-foreground")} />
              <div>
                <p className="font-medium">{step.title}</p>
                {step.place ? <p className="text-[13px] text-muted-foreground">{step.place}</p> : null}
              </div>
              <p className="text-[13px] text-muted-foreground tabular-nums">{step.time}</p>
            </li>
          ))}
        </ol>
        <dl className="mt-10 border-b border-border">
          {facts.map((fact) => (
            <div key={fact.label} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 border-t border-border py-3">
              <dt className="text-muted-foreground">{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
          <div className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-4 border-t border-border py-2">
            <dt className="text-muted-foreground">{tracking.carrier.split(" ")[0]}</dt>
            <dd className="flex items-center justify-between gap-3 font-mono text-[13px]">
              {tracking.number}
              <CopyButton className="-me-1.5" value={tracking.number} aria-label={`Copy the ${tracking.carrier} number`} />
            </dd>
          </div>
          {onAlertsChange ? (
            <div className="flex items-center justify-between gap-4 border-t border-border py-3">
              <dt id="tracking-alerts">Text me when it arrives</dt>
              <dd className="flex">
                <Switch aria-labelledby="tracking-alerts" checked={alerts} onCheckedChange={changeAlerts} />
              </dd>
            </div>
          ) : null}
        </dl>
        {failed ? <p role="alert" className="mt-2 text-[13px] text-destructive">That did not save. Try again.</p> : null}
      </div>
      <div className="h-96 overflow-hidden rounded-3xl lg:h-auto lg:min-h-136">{map}</div>
    </section>
  );
}
