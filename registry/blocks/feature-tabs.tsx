"use client";

import { CheckIcon, FileTextIcon } from "lucide-react";
import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export type FeatureTab = { id: string; title: string; text: string; scene: ReactNode };
export type FeatureTabsProps = Omit<ComponentProps<"section">, "title"> & {
  title?: string;
  tabs?: FeatureTab[];
  /** Seconds before moving on by itself. It stops for good once someone picks a tab. 0 turns it off. */
  advance?: number;
};

const panel = "w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-lg";
const defaultTabs: FeatureTab[] = [
  {
    id: "collect",
    title: "Collect",
    text: "People upload receipts by photo, email or drag and drop.",
    scene: (
      <div className={panel}>
        <p className="mb-4 font-medium">March receipts</p>
        {[["hotel-lisbon.pdf", 100], ["train-02.jpg", 100], ["dinner-team.jpg", 62]].map(([name, value]) => (
          <div key={name} className="flex items-center gap-3 py-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-foreground/6 text-muted-foreground"><FileTextIcon className="size-4" /></span>
            <div className="min-w-0 flex-1">
              <p className="mb-1.5 truncate text-[13px] font-medium">{name}</p>
              <Progress aria-label={`${name} upload`} size="sm" value={Number(value)} tone={value === 100 ? "success" : "brand"} />
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "check",
    title: "Check",
    text: "Amounts, dates and tax are read for you, and anything odd is flagged.",
    scene: (
      <div className={panel}>
        <div className="mb-4 flex items-center justify-between">
          <p className="font-medium">hotel-lisbon.pdf</p>
          <Badge tone="warning" dot>1 to check</Badge>
        </div>
        <dl className="text-[13px]">
          {[["Total", "€412.00", true], ["Tax", "€23.32", true], ["Nights", "2", true], ["Policy", "€12 over the limit", false]].map(([term, value, fine]) => (
            <div key={String(term)} className="flex items-center justify-between border-t border-border py-2.5">
              <dt className="text-muted-foreground">{term}</dt>
              <dd className={cn("flex items-center gap-1.5 font-medium tabular-nums", !fine && "text-warning")}>{value} {fine ? <CheckIcon aria-hidden className="size-3.5 text-success" /> : null}</dd>
            </div>
          ))}
        </dl>
      </div>
    ),
  },
  {
    id: "pay",
    title: "Pay back",
    text: "Approve a whole team in one step. Money arrives the next day.",
    scene: (
      <div className={panel}>
        <p className="text-[13px] text-muted-foreground">Paying back</p>
        <p className="mb-3 text-3xl font-medium tracking-tight tabular-nums">$1,284.50</p>
        {[["Priya Raman", "$462.10"], ["Tomás Vega", "$518.40"], ["Lee Chen", "$304.00"]].map(([name, amount]) => (
          <div key={name} className="flex items-center gap-2.5 border-t border-border py-2.5 text-[13px]">
            <Avatar name={name!} size="sm" /> <span className="flex-1 font-medium">{name}</span> <span className="tabular-nums">{amount}</span>
          </div>
        ))}
        <p className="mt-2 flex h-9 items-center justify-center gap-2 rounded-lg bg-success/12 text-[13px] font-medium text-success"><CheckIcon aria-hidden className="size-4" /> Arrives tomorrow</p>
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
        <div className="relative grid min-h-110 rounded-4xl bg-tray ring-1 ring-border/60 ring-inset">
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
