import { ArrowRightIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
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
    <div className="relative h-104 overflow-hidden rounded-3xl bg-tray ring-1 ring-border/60 ring-inset sm:h-128" role="img" aria-label="A delivery map with a driver four minutes away">
      <svg viewBox="0 0 560 520" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" fill="none" aria-hidden>
        <path d="M-10 372c90-34 150 18 236-6s150-92 344-58v222H-10z" className="fill-chart-2/14" />
        <path d="M70 60h92v78H70zM196 60h118v78H196zM352 176h96v66h-96z" className="fill-foreground/[0.035]" />
        <path d="M352 60h96v78h-96z" className="fill-success/10" />
        <g className="stroke-card" strokeWidth="13">
          {["M52-10v540", "M180-10v540", "M334-10v540", "M466-10v540", "M-10 156h580", "M-10 262h580", "M-10 40h580", "M-10 470 570-60"].map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <path d="M334 262V156h132V76" className="stroke-foreground/25" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 9" />
        <path d="M52 420V262h282" className="stroke-foreground" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {[[52, 420], [180, 262], [466, 76]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="6.5" className="fill-card stroke-foreground" strokeWidth="3.5" />
        ))}
        <circle cx="334" cy="262" r="19" className="fill-brand/16" />
        <circle cx="334" cy="262" r="9" className="fill-brand stroke-card" strokeWidth="3.5" />
      </svg>
      <div aria-hidden className="absolute inset-x-4 bottom-4 rounded-2xl border border-border bg-popover px-5 py-4 shadow-lg sm:inset-x-6 sm:bottom-6">
        <div className="flex items-baseline justify-between gap-4">
          <p className="truncate font-medium">Tomás is 4 minutes away</p>
          <p className="shrink-0 text-[13px] text-muted-foreground tabular-nums">Stop 3 of 4</p>
        </div>
        <p className="mt-0.5 truncate text-[13px] text-muted-foreground">2 boxes for Harbor &amp; Pine, to the back door</p>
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
        <h1 className="text-[2.75rem]/[1.04] font-medium tracking-[-0.035em] text-balance sm:text-[3.75rem]/[1.02]">{title}</h1>
        <p className="mt-5 max-w-md text-base/7 text-pretty text-muted-foreground sm:text-lg/7">{description}</p>
        <div className="mt-8 flex flex-wrap gap-2.5">
          <ButtonLink size="lg" href={action.href}>
            {action.label} <ArrowRightIcon className="rtl:-scale-x-100" />
          </ButtonLink>
          <ButtonLink size="lg" variant="outline" href={secondary.href}>
            {secondary.label}
          </ButtonLink>
        </div>
        <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-1.5 text-[13px] text-muted-foreground">
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
      {children}
    </section>
  );
}
