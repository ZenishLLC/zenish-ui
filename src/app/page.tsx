import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Tab, Tabs, TabsList, TabsPanel } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Command } from "@/site/components/code";
import { Demo } from "@/site/components/demo";
import { SiteFooter } from "@/site/components/site-footer";
import { SiteHeader } from "@/site/components/site-header";
import { allItems, catalog, installCommand } from "@/site/lib/catalog";

/** Column by column, so tall and short pieces interlock. */
const wall = [
  ["prompt-input", "area-chart", "date-picker", "reactions"],
  ["tool-call", "calendar", "slider", "trace-waterfall"],
  ["donut-chart", "approval-card", "number-ticker", "file-upload"],
];
const heights: Record<string, string> = {
  "prompt-input": "h-60",
  "area-chart": "h-84",
  "date-picker": "h-56",
  reactions: "h-44",
  "tool-call": "h-64",
  calendar: "h-92",
  slider: "h-52",
  "trace-waterfall": "h-72",
  "donut-chart": "h-84",
  "approval-card": "h-60",
  "number-ticker": "h-52",
  "file-upload": "h-80",
};
const find = (name: string) => allItems.find((item) => item.name === name);

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-7xl items-end gap-x-12 gap-y-8 px-4 pt-14 pb-12 sm:px-6 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_26rem]">
          <div>
            <h1 className="max-w-2xl text-[2.5rem]/[1.08] font-medium tracking-[-0.03em] text-balance sm:text-6xl/[1.04]">Good interfaces, installed by name</h1>
            <p className="mt-5 max-w-lg text-base/7 text-pretty text-muted-foreground">
              {allItems.length} open source React components, charts, agent interfaces and screens. Your coding agent picks one, installs the source, and it is yours to change.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              <ButtonLink size="lg" render={<Link href="/components" />}>
                Browse components <ArrowRightIcon className="rtl:-scale-x-100" />
              </ButtonLink>
              <ButtonLink size="lg" variant="outline" render={<Link href="/docs" />}>
                Read the docs
              </ButtonLink>
            </div>
          </div>
          <Tabs defaultValue="agent" className="min-w-0">
            <TabsList>
              <Tab value="agent">For your agent</Tab>
              <Tab value="you">For you</Tab>
            </TabsList>
            <TabsPanel value="agent">
              <Command value={installCommand("skill")} />
              <p className="mt-2 text-[13px] text-pretty text-muted-foreground">Adds a skill with the full catalog and design rules. Then ask for what you need.</p>
            </TabsPanel>
            <TabsPanel value="you">
              <Command value={installCommand("button")} />
              <p className="mt-2 text-[13px] text-pretty text-muted-foreground">Writes one file to components/ui, along with anything it builds on.</p>
            </TabsPanel>
          </Tabs>
        </section>

        <section aria-label="Live components" className="mx-auto grid max-w-7xl gap-3 px-4 sm:px-6 md:grid-cols-2 lg:grid-cols-3">
          {wall.map((column, i) => (
            <div key={i} className={cn("flex min-w-0 flex-col gap-3", i === 2 && "max-lg:hidden")}>
              {column.map((name) => {
                const item = find(name);
                if (!item) return null;
                return (
                  <div key={name} className="rounded-2xl bg-tray p-1 ring-1 ring-border/60 ring-inset">
                    <div className={cn("relative isolate grid grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden p-3", heights[name])}>
                      <Demo name={name} />
                    </div>
                    <Link href={`/components/${name}`} className="flex items-center justify-between rounded-xl px-3 py-2 text-[13px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
                      {item.title} <ArrowRightIcon className="size-3.5 rtl:-scale-x-100" />
                    </Link>
                  </div>
                );
              })}
            </div>
          ))}
        </section>

        <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
          <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[22rem_minmax(0,1fr)]">
            <div>
              <h2 className="text-3xl font-medium tracking-tight text-balance">Find the right piece fast</h2>
              <p className="mt-3 text-base/7 text-pretty text-muted-foreground">Every item says what it is for and what to use instead, so people and agents choose the same way.</p>
            </div>
            <ul className="divide-y divide-border border-y border-border">
              {catalog.map((category) => (
                <li key={category.slug}>
                  <Link href={`/components#${category.slug}`} className="group/row grid items-baseline gap-x-6 gap-y-0.5 py-4 outline-none focus-visible:outline-2 focus-visible:outline-ring sm:grid-cols-[11rem_minmax(0,1fr)_auto]">
                    <span className="font-medium">
                      {category.title} <span className="font-normal text-muted-foreground tabular-nums">{category.items.length}</span>
                    </span>
                    <span className="truncate text-[13px] text-muted-foreground">
                      {category.items
                        .slice(0, 7)
                        .map((item) => item.title)
                        .join(", ")}
                    </span>
                    <ArrowRightIcon className="size-4 self-center text-muted-foreground transition-transform duration-200 ease-out group-hover/row:translate-x-1 max-sm:hidden rtl:-scale-x-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
