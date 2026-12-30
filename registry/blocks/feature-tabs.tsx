"use client";

import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export type FeatureTab = { id: string; title: string; text: string; scene: ReactNode };
export type FeatureTabsProps = Omit<ComponentProps<"section">, "title"> & {
  title?: string;
  tabs?: FeatureTab[];
  /** Seconds before moving on by itself. It stops for good once someone picks a tab. 0 turns it off. */
  advance?: number;
};

const panel = "w-full max-w-sm rounded-2xl border border-border bg-card p-5 text-[13px] shadow-lg";
const row = "flex items-center justify-between gap-4 border-t border-border py-2.5";

/** A crumpled paper receipt, as it looks in a phone photo. */
function ReceiptPhoto({ lines, total, tilt }: { lines: number[]; total: string; tilt: number }) {
  return (
    <svg aria-hidden viewBox="0 0 120 150" className="w-full rounded-lg">
      <rect width="120" height="150" fill="oklch(0.56 0.045 55)" />
      <path d="M0 38c40-9 78 7 120-3M0 92c36 8 82-9 120 2M0 128c44-7 70 5 120-4" stroke="oklch(0.45 0.045 50)" strokeWidth="1.2" fill="none" opacity="0.5" />
      <g transform={`rotate(${tilt} 60 75)`}>
        <path d="M31 21h60v112l-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4Z" fill="black" opacity="0.28" />
        <path d="M28 16h60v112l-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4Z" fill="oklch(0.97 0.006 90)" />
        <g fill="oklch(0.42 0.01 80)">
          <rect x="44" y="25" width="28" height="4" rx="1" />
          {lines.map((width, i) => (
            <g key={i} opacity="0.55">
              <rect x="34" y={40 + i * 9} width={width} height="2.4" rx="1" />
              <rect x="74" y={40 + i * 9} width="8" height="2.4" rx="1" />
            </g>
          ))}
          <path d="M34 88h48" stroke="oklch(0.42 0.01 80)" strokeWidth="0.8" strokeDasharray="2 2" />
          <text x="82" y="102" textAnchor="end" fontSize="10" fontWeight="600">{total}</text>
        </g>
      </g>
    </svg>
  );
}

const defaultTabs: FeatureTab[] = [
  {
    id: "collect",
    title: "Take a photo",
    text: "Send receipts from your phone, or forward the email.",
    scene: (
      <div className={panel}>
        <div className="grid grid-cols-3 gap-2.5">
          <ReceiptPhoto lines={[26, 32, 22, 30]} total="412.00" tilt={-5} />
          <ReceiptPhoto lines={[30, 20]} total="38.50" tilt={4} />
          <ReceiptPhoto lines={[24, 31, 28, 19, 27]} total="67.90" tilt={-2} />
        </div>
        <div className="mt-5 flex items-baseline justify-between">
          <p className="font-medium">Lisbon, March 3 to 5</p>
          <p className="text-muted-foreground tabular-nums">3 receipts</p>
        </div>
      </div>
    ),
  },
  {
    id: "check",
    title: "Check the details",
    text: "Amounts and dates are filled in. Anything odd is pointed out.",
    scene: (
      <div className={panel}>
        <p className="pb-3 text-sm font-medium">Hotel Miradouro</p>
        <dl>
          {[["Date", "March 3, 2 nights"], ["Total", "€412.00"], ["Tax", "€23.32"]].map(([term, value]) => (
            <div key={term} className={row}>
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="flex gap-2.5 border-t border-border pt-3 text-pretty">
          <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-warning" />
          €6 a night over the limit for Lisbon. Ask Priya to approve it.
        </p>
      </div>
    ),
  },
  {
    id: "pay",
    title: "Get paid back",
    text: "Approve the whole team at once. Money arrives the next day.",
    scene: (
      <div className={panel}>
        <p className="text-3xl font-medium tracking-[-0.03em] tabular-nums">$1,284.50</p>
        <p className="mt-1 mb-4 text-muted-foreground">Arrives Thursday, March 12</p>
        {[["Priya Raman", "$462.10"], ["Tomás Vega", "$518.40"], ["Lee Chen", "$304.00"]].map(([name, amount]) => (
          <div key={name} className={row}>
            <span className="flex items-center gap-2.5"><Avatar name={name!} size="sm" /> {name}</span>
            <span className="tabular-nums">{amount}</span>
          </div>
        ))}
      </div>
    ),
  },
];

export function FeatureTabs({ title = "From receipt to refund in a day", tabs = defaultTabs, advance = 6, className, ...props }: FeatureTabsProps) {
  const [active, setActive] = useState(tabs[0]?.id);
  const [auto, setAuto] = useState(advance > 0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setAuto(false);
  }, []);
  const next = () => setActive(tabs[(tabs.findIndex((tab) => tab.id === active) + 1) % tabs.length]?.id);
  return (
    <section data-slot="feature-tabs" className={cn("mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28", className)} {...props}>
      <h2 className="mb-12 max-w-lg text-4xl/[1.08] font-medium tracking-[-0.03em] text-balance">{title}</h2>
      <Tabs.Root
        orientation="vertical"
        value={active}
        onValueChange={(value) => {
          setActive(String(value));
          setAuto(false);
        }}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        className="grid gap-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-14"
      >
        <Tabs.List aria-label={title} className="flex flex-col">
          {tabs.map((tab) => (
            <Tabs.Tab key={tab.id} value={tab.id} className="group/tab relative cursor-default border-t border-border py-5 text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              {tab.id === active ? (
                <span aria-hidden className="absolute inset-x-0 -top-px h-px overflow-hidden bg-border">
                  <span
                    key={`${tab.id}${auto}`}
                    onAnimationEnd={next}
                    className={cn("block h-full origin-left bg-foreground rtl:origin-right", auto && "animate-[feature-fill_linear_forwards]")}
                    style={auto ? { animationDuration: `${advance}s`, animationPlayState: paused ? "paused" : "running" } : undefined}
                  />
                </span>
              ) : null}
              <span className="block text-lg font-medium tracking-tight text-muted-foreground transition-colors duration-300 group-hover/tab:text-foreground group-data-active/tab:text-foreground">{tab.title}</span>
              <span className="mt-1 block text-pretty text-muted-foreground">{tab.text}</span>
            </Tabs.Tab>
          ))}
        </Tabs.List>
        <div className="relative grid min-h-110 rounded-3xl bg-tray">
          {tabs.map((tab) => (
            <Tabs.Panel key={tab.id} value={tab.id} tabIndex={-1} className="col-start-1 row-start-1 grid place-items-center p-5 transition-[opacity,translate,scale] duration-500 ease-out outline-none data-hidden:hidden starting:translate-y-4 starting:scale-98 starting:opacity-0">
              {tab.scene}
            </Tabs.Panel>
          ))}
        </div>
      </Tabs.Root>
      <style href="zenish-feature-fill" precedence="default">{"@keyframes feature-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}"}</style>
    </section>
  );
}
