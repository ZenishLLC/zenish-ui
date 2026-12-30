import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Tab, Tabs, TabsList, TabsPanel } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { AgentStory } from "@/site/components/agent-story";
import { BlockShowcase } from "@/site/components/block-showcase";
import { Command } from "@/site/components/command";
import { Demo } from "@/site/components/demo";
import { LookPicker } from "@/site/components/look-picker";
import { LookSample } from "@/site/components/look-sample";
import { SiteFooter } from "@/site/components/site-footer";
import { GitHubMark, SiteHeader } from "@/site/components/site-header";
import { allItems, catalog, findItem } from "@/site/lib/catalog";
import { categoryHref, countIn, itemHref } from "@/site/lib/menu";
import { shareImage } from "@/site/lib/page-meta";
import { asset, installCommand, repoUrl, siteUrl } from "@/site/lib/site";

export const metadata = { alternates: { canonical: `${siteUrl}/` }, openGraph: { url: `${siteUrl}/`, type: "website", siteName: "Zenish UI", images: [shareImage] } };

/** Column by column, so tall and short pieces interlock. */
const wall = [
  ["prompt-input", "area-chart", "date-picker", "timeline"],
  ["tool-call", "calendar", "slider", "trace-waterfall"],
  ["donut-chart", "approval-card", "number-ticker", "file-upload"],
];
const heights: Record<string, string> = {
  "prompt-input": "h-56",
  "area-chart": "h-84",
  "date-picker": "h-52",
  timeline: "h-84",
  "tool-call": "h-60",
  calendar: "h-92",
  slider: "h-56",
  "trace-waterfall": "h-68",
  "donut-chart": "h-92",
  "approval-card": "h-56",
  "number-ticker": "h-48",
  "file-upload": "h-80",
};
const screens = [
  { name: "dashboard-overview", tab: "Dashboard" },
  { name: "chat-app", tab: "Chat" },
  { name: "agent-console", tab: "Agent console" },
  { name: "kanban-board", tab: "Board" },
  { name: "week-calendar", tab: "Calendar" },
  { name: "inbox", tab: "Inbox" },
  { name: "product-page", tab: "Store" },
].map((screen) => ({ ...screen, title: findItem(screen.name)!.title, description: findItem(screen.name)!.description }));
const chartWall = ["sankey-chart", "candlestick-chart", "radar-chart", "calendar-heatmap", "dot-globe", "ridgeline-chart"];

const checks = [
  { title: "Works from the keyboard", text: "Menus, dialogs, tabs and pickers get focus and arrow keys from Base UI." },
  { title: "Readable in both themes", text: "On every change, each example is checked for contrast, names and roles in light and dark." },
  { title: "Fits a phone", text: "On every change, each example is opened at 360 pixels wide and must not scroll sideways." },
  { title: "Installs cleanly", text: "On every change, the whole catalog is installed into a new app, type checked and built." },
];

/** Every file that arrives with an item, itself left out. */
function filesWith(name: string) {
  const found = new Set<string>();
  const visit = (at: string) => findItem(at)?.local.forEach((dep) => !found.has(dep) && (found.add(dep), visit(dep)));
  visit(name);
  return found.size;
}

const container = "mx-auto max-w-7xl px-4 sm:px-6";

function Intro({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h2 className="text-3xl font-medium tracking-tight text-balance">{title}</h2>
      <p className="mt-3 max-w-lg text-base/7 text-pretty text-muted-foreground">{children}</p>
    </div>
  );
}

function Piece({ name, className }: { name: string; className: string }) {
  return (
    <div className="min-w-0 rounded-2xl bg-tray p-1 ring-1 ring-border/60 ring-inset">
      <div className={cn("relative isolate grid grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden p-3", className)}>
        <Demo name={name} />
      </div>
      <Link href={itemHref(name)} className="flex items-center justify-between rounded-xl px-3 py-2 text-[13px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
        {findItem(name)!.title} <ArrowRightIcon className="size-3.5 rtl:-scale-x-100" />
      </Link>
    </div>
  );
}

const more = "inline-flex items-center gap-1.5 rounded-md font-medium text-brand underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="content">
        <section className={cn(container, "grid items-end gap-x-12 gap-y-8 pt-14 pb-12 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_27rem]")}>
          <div>
            <h1 className="max-w-2xl text-[2.5rem]/[1.08] font-medium tracking-[-0.03em] text-balance sm:text-6xl/[1.04]">Good interfaces, installed by name</h1>
            <p className="mt-5 max-w-lg text-base/7 text-pretty text-muted-foreground">
              {allItems.length} open source React components, charts, agent interfaces and full screens. Your coding agent picks one, installs the source, and it is yours to change.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              <ButtonLink size="lg" render={<Link href="/components/" />}>
                Browse components <ArrowRightIcon className="rtl:-scale-x-100" />
              </ButtonLink>
              <ButtonLink size="lg" variant="outline" href={repoUrl}>
                <GitHubMark /> GitHub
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

        <section aria-label="Live components" className={cn(container, "grid gap-3 md:grid-cols-2 lg:grid-cols-3")}>
          {wall.map((column, i) => (
            <div key={i} className={cn("flex min-w-0 flex-col gap-3", i === 2 && "max-lg:hidden")}>
              {column.map((name) => (
                <Piece key={name} name={name} className={heights[name]!} />
              ))}
            </div>
          ))}
        </section>

        <section className={cn(container, "grid items-center gap-x-16 gap-y-10 pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]")}>
          <div>
            <Intro title="Your agent knows what to pick">A list of names leaves an agent guessing. Here every item says what it is for and what to use instead, in files agents already know how to read.</Intro>
            <dl className="mt-8 grid max-w-lg gap-5">
              {[
                { term: "A skill", text: "Claude Code loads the catalog and design rules when a task involves an interface." },
                { term: "Plain text docs", text: "llms.txt lists everything. Each item has a Markdown page with props, an example and source." },
                { term: "MCP and terminal", text: "Agents can search, read and install items through the shadcn MCP server or CLI." },
              ].map((entry) => (
                <div key={entry.term} className="grid gap-x-6 gap-y-0.5 border-t border-border pt-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
                  <dt className="font-medium">{entry.term}</dt>
                  <dd className="text-pretty text-muted-foreground">{entry.text}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
              <Link href="/docs/coding-agents/" className={more}>Set up your agent <ArrowRightIcon className="size-4 rtl:-scale-x-100" /></Link>
              <a href={asset("/llms.txt")} className={more}>Open llms.txt</a>
            </p>
          </div>
          <AgentStory files={filesWith("billing-overview")} />
        </section>

        <section className={cn(container, "pt-28")}>
          <Intro title="Whole screens, not just parts" className="mb-8">
            {countIn("blocks")} dashboards, app screens and marketing sections. Everything below is live, so drag a card, send a message or switch the theme.
          </Intro>
          <BlockShowcase items={screens} />
          <p className="mt-6"><Link href="/blocks/" className={more}>See every block <ArrowRightIcon className="size-4 rtl:-scale-x-100" /></Link></p>
        </section>

        <section className={cn(container, "pt-28")}>
          <Intro title="Charts for the odd questions too" className="mb-8">
            {countIn("charts")} charts, from a plain line to an order book. The common ones share one data shape, and all of them take their colors from your theme.
          </Intro>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {chartWall.map((name) => (
              <Piece key={name} name={name} className="h-96" />
            ))}
          </div>
          <p className="mt-6"><Link href="/charts/" className={more}>See every chart <ArrowRightIcon className="size-4 rtl:-scale-x-100" /></Link></p>
        </section>

        <section className={cn(container, "pt-28")}>
          <div className="grid items-center gap-x-16 gap-y-8 rounded-3xl bg-tray p-6 ring-1 ring-border/60 ring-inset sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]">
            <div>
              <Intro title="Make it look like yours">Color, corners and depth come from a handful of variables. Try it here, and this whole site changes with you, live screens included.</Intro>
              <LookPicker className="mt-6" />
              <p className="mt-6"><Link href="/docs/theming/" className={more}>Read about theming <ArrowRightIcon className="size-4 rtl:-scale-x-100" /></Link></p>
            </div>
            <div className="relative isolate grid min-h-92 grid-cols-[minmax(0,1fr)] place-items-center">
              <LookSample />
            </div>
          </div>
        </section>

        <section className={cn(container, "pt-28")}>
          <Intro title="Checked before it ships">The bar is the same for every item, from a badge to a dashboard.</Intro>
          <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {checks.map((check) => (
              <li key={check.title} className="border-t border-border pt-4">
                <h3 className="font-medium">{check.title}</h3>
                <p className="mt-1 text-pretty text-muted-foreground">{check.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={cn(container, "pt-28")}>
          <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[22rem_minmax(0,1fr)]">
            <Intro title="Find the right piece">Browse by category, or press <span className="whitespace-nowrap">⌘ K</span> and type what you need.</Intro>
            <ul className="divide-y divide-border border-y border-border">
              {catalog.map((category) => (
                <li key={category.slug}>
                  <Link href={categoryHref(category.slug)} className="group/row grid items-baseline gap-x-6 gap-y-0.5 py-4 outline-none focus-visible:outline-2 focus-visible:outline-ring sm:grid-cols-[14rem_minmax(0,1fr)_auto]">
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

        <section className={cn(container, "pt-28")}>
          <div className="grid items-center gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_27rem]">
            <Intro title="Start with one">Free and open source under the MIT license. Add a single component to a project you already have and see how it feels.</Intro>
            <div className="min-w-0">
              <Command choice value={installCommand("theme", "button")} />
              <p className="mt-3 text-[13px] text-muted-foreground">
                New project? <Link href="/docs/installation/" className={more}>Follow the setup guide</Link>
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
