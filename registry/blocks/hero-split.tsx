"use client";

import { ArrowRightIcon, CheckIcon, MapPinIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ShaderGradient } from "@/components/ui/shader-gradient";
import { cn } from "@/lib/utils";

export type HeroSplitProps = Omit<ComponentProps<"section">, "title" | "children"> & {
  title?: string;
  description?: string;
  action?: { label: string; href: string };
  secondary?: { label: string; href: string };
  /** Short reasons to believe the headline. */
  points?: string[];
  /** Your picture or product scene. */
  children?: ReactNode;
};

/** A delivery seen by the customer and the dispatcher at once. Swap in your own scene. */
function DeliveryScene() {
  return (
    <div className="relative isolate h-120 overflow-hidden rounded-4xl sm:h-136" role="img" aria-label="A delivery map with a driver four minutes away">
      <ShaderGradient colors={["var(--tray)", "var(--chart-1)", "var(--tray)", "var(--chart-2)"]} speed={0.6} />
      <div aria-hidden className="absolute inset-x-6 top-8 bottom-24 overflow-hidden rounded-3xl border border-border bg-card shadow-xl sm:inset-x-12 sm:top-12">
        <svg viewBox="0 0 400 380" preserveAspectRatio="xMidYMid slice" className="size-full" fill="none">
          <rect width="400" height="380" className="fill-tray" />
          <path d="M-10 250C70 230 110 290 190 270s120-70 220-50v170H-10z" className="fill-chart-2/20" />
          {["M60-10v400", "M150-10v400", "M250-10v400", "M340-10v400", "M-10 60h420", "M-10 150h420", "M-10 215h420", "M30 400 380-20"].map((d) => (
            <path key={d} d={d} className="stroke-card" strokeWidth="11" />
          ))}
          <path d="M60 330V215h90v-65h100V60h62" className="stroke-brand" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M250 150V60h62" className="stroke-brand/25" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="60" cy="330" r="7" className="fill-card stroke-brand" strokeWidth="4" />
          <circle cx="250" cy="150" r="20" className="fill-brand/20" />
          <circle cx="250" cy="150" r="9" className="fill-brand stroke-card" strokeWidth="3.5" />
        </svg>
        <span className="absolute top-[10%] right-[13%] grid size-9 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg">
          <MapPinIcon className="size-4.5" />
        </span>
      </div>
      <div aria-hidden className="absolute inset-x-10 bottom-8 rounded-2xl border border-border bg-popover p-4 shadow-xl sm:inset-x-20">
        <div className="flex items-center gap-3">
          <Avatar name="Tomás Vega" size="lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">Tomás is 4 minutes away</p>
            <p className="truncate text-[13px] text-muted-foreground">2 boxes for Harbor &amp; Pine</p>
          </div>
          <Badge tone="brand" dot="pulse" className="max-sm:hidden">Live</Badge>
        </div>
        <div className="mt-3.5 grid grid-cols-4 gap-1">
          {[1, 1, 1, 0].map((done, i) => (
            <span key={i} className={cn("h-1 rounded-full", done ? "bg-brand" : "bg-foreground/12")} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function HeroSplit({
  title = "Every delivery, where you said it would be",
  description = "Tern plans the route, keeps drivers on time and shows customers a live map. Setup takes an afternoon.",
  action = { label: "Plan a route", href: "/start" },
  secondary = { label: "See pricing", href: "/pricing" },
  points = ["Free for two drivers", "Works with paper lists", "No card needed"],
  children = <DeliveryScene />,
  className,
  ...props
}: HeroSplitProps) {
  return (
    <section data-slot="hero-split" className={cn("mx-auto grid w-full max-w-7xl items-center gap-x-16 gap-y-12 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-12", className)} {...props}>
      <div>
        <h1 className="text-[2.75rem]/[1.04] font-medium tracking-[-0.035em] text-balance sm:text-6xl/[1.02]">{title}</h1>
        <p className="mt-5 max-w-md text-base/7 text-pretty text-muted-foreground sm:text-lg/8">{description}</p>
        <div className="mt-8 flex flex-wrap gap-2.5">
          <ButtonLink size="lg" href={action.href}>
            {action.label} <ArrowRightIcon className="rtl:-scale-x-100" />
          </ButtonLink>
          <ButtonLink size="lg" variant="outline" href={secondary.href}>
            {secondary.label}
          </ButtonLink>
        </div>
        <ul className="mt-9 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
          {points.map((point) => (
            <li key={point} className="flex items-center gap-1.5">
              <CheckIcon className="size-4 text-success" aria-hidden /> {point}
            </li>
          ))}
        </ul>
      </div>
      {children}
    </section>
  );
}
