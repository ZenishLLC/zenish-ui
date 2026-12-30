"use client";

import { ArrowDownRightIcon, ArrowUpRightIcon } from "lucide-react";
import { useState } from "react";
import { BarList, type BarListItem } from "@/components/charts/bar-list";
import { LineChart } from "@/components/charts/line-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Tab, Tabs, TabsList, TabsPanel } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export type AnalyticsMetric = {
  id: string;
  label: string;
  value: string;
  change: number;
  lowerIsBetter?: boolean;
  format?: (value: number) => string;
  points: { label: string; now: number; before: number }[];
};
export type AnalyticsList = { title: string; tabs: { label: string; items: BarListItem[] }[] };
export type AnalyticsDashboardProps = {
  site?: string;
  /** People on the site right now. */
  live?: number;
  metrics?: AnalyticsMetric[];
  lists?: AnalyticsList[];
  onRangeChange?: (range: string) => void;
};

const days = Array.from({ length: 14 }, (_, i) => `Feb ${i + 10}`);
const series = (base: number, swing: number, lift: number) =>
  days.map((label, i) => ({
    label,
    now: Math.max(0, Math.round((base + lift * i + swing * Math.sin(i * 0.9) - (i % 7 > 4 ? swing : 0)) * 100) / 100),
    before: Math.max(0, Math.round((base * 0.86 + lift * i * 0.6 + swing * Math.cos(i * 0.8) - (i % 7 > 4 ? swing : 0)) * 100) / 100),
  }));
const defaultMetrics: AnalyticsMetric[] = [
  { id: "visitors", label: "Visitors", value: "38.4K", change: 0.142, points: series(2300, 420, 64) },
  { id: "views", label: "Page views", value: "121K", change: 0.096, points: series(7400, 1300, 180) },
  { id: "bounce", label: "Bounce rate", value: "41%", change: -0.034, lowerIsBetter: true, format: (value) => `${Math.round(value)}%`, points: series(46, 4, -0.5) },
  { id: "time", label: "Time on page", value: "2m 18s", change: 0.021, format: (value) => `${Math.floor(value / 60)}m ${Math.round(value % 60)}s`, points: series(124, 14, 1.4) },
];
const list = (items: [string, number][]): BarListItem[] => items.map(([label, value]) => ({ key: label, label, value }));
const defaultLists: AnalyticsList[] = [
  {
    title: "Pages",
    tabs: [
      { label: "Top", items: list([["/", 14200], ["/pricing", 8630], ["/guides/first-invoice", 5210], ["/changelog", 3090], ["/about", 1240]]) },
      { label: "Entry", items: list([["/", 11800], ["/guides/first-invoice", 4720], ["/pricing", 2960], ["/guides/tax-basics", 1880], ["/changelog", 960]]) },
    ],
  },
  {
    title: "Sources",
    tabs: [
      { label: "Channel", items: list([["Search", 16900], ["Direct", 9800], ["Newsletter", 5400], ["Social", 3700], ["Partners", 2600]]) },
      { label: "Campaign", items: list([["spring-launch", 6100], ["tax-season", 3900], ["partner-kit", 1700], ["webinar-02", 820]]) },
    ],
  },
  {
    title: "Locations",
    tabs: [
      { label: "Country", items: list([["United States", 12700], ["Germany", 6900], ["Canada", 5100], ["Kenya", 3800], ["Japan", 2900]]) },
      { label: "City", items: list([["Berlin", 3100], ["Vancouver", 2700], ["Nairobi", 2400], ["Chicago", 2200], ["Osaka", 1600]]) },
    ],
  },
];

export function AnalyticsDashboard({ site = "northwind.example", live = 214, metrics = defaultMetrics, lists = defaultLists, onRangeChange }: AnalyticsDashboardProps) {
  const [active, setActive] = useState(metrics[0]?.id);
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-medium tracking-tight">{site}</h1>
        <Badge tone="success" dot="pulse">
          {live.toLocaleString("en-US")} online now
        </Badge>
        <div className="ms-auto w-40 max-sm:w-full">
          <Select
            aria-label="Date range"
            defaultValue="14d"
            onValueChange={(value) => value && onRangeChange?.(value)}
            options={[
              { value: "24h", label: "Last 24 hours" },
              { value: "14d", label: "Last 14 days" },
              { value: "90d", label: "Last 90 days" },
            ]}
          />
        </div>
      </header>
      <Card className="min-w-0 overflow-hidden">
        <Tabs value={active} onValueChange={(value) => setActive(String(value))} className="gap-0">
          <TabsList variant="pill" aria-label="Metric" className="grid w-full grid-cols-2 gap-0 border-b border-border md:grid-cols-4 [&>span]:hidden">
            {metrics.map((metric) => {
              const good = metric.change > 0 !== !!metric.lowerIsBetter;
              const Arrow = metric.change > 0 ? ArrowUpRightIcon : ArrowDownRightIcon;
              return (
                <Tab
                  key={metric.id}
                  value={metric.id}
                  className="relative h-auto flex-col items-start justify-start gap-0.5 rounded-none border-border px-4 py-3.5 text-start font-normal after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-center after:scale-x-0 after:bg-foreground after:transition-transform after:duration-300 after:ease-out hover:bg-foreground/[0.02] data-active:after:scale-x-100 max-md:odd:border-e max-md:nth-[-n+2]:border-b md:not-last:border-e"
                >
                  <span className="text-[13px]">{metric.label}</span>
                  <span className="text-2xl/8 font-medium tracking-tight text-foreground tabular-nums">{metric.value}</span>
                  <span className={cn("flex items-center gap-0.5 text-xs font-medium tabular-nums", good ? "text-success" : "text-destructive")}>
                    <Arrow className="size-3.5" aria-hidden />
                    {Math.abs(metric.change * 100).toLocaleString("en-US", { maximumFractionDigits: 1 })}%
                    <span className="sr-only">{metric.change > 0 ? "up" : "down"}</span>
                  </span>
                </Tab>
              );
            })}
          </TabsList>
          {metrics.map((metric) => (
            <TabsPanel key={metric.id} value={metric.id} className="p-4">
              <LineChart
                label={metric.label}
                data={metric.points}
                index="label"
                series={[
                  { key: "now", label: "This period" },
                  { key: "before", label: "Period before", comparison: true, dashed: true },
                ]}
                format={metric.format ?? "compact"}
                height={300}
              />
            </TabsPanel>
          ))}
        </Tabs>
      </Card>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {lists.map((group) => (
          <Card key={group.title} className="min-w-0">
            <CardContent>
              <Tabs defaultValue={group.tabs[0]?.label} className="gap-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-sm font-medium">{group.title}</h2>
                  <TabsList aria-label={`${group.title} by`}>
                    {group.tabs.map((tab) => (
                      <Tab key={tab.label} value={tab.label} className="h-6 px-2 text-xs">
                        {tab.label}
                      </Tab>
                    ))}
                  </TabsList>
                </div>
                {group.tabs.map((tab) => (
                  <TabsPanel key={tab.label} value={tab.label}>
                    <BarList label={`${group.title} by ${tab.label.toLowerCase()}`} data={tab.items} format="compact" />
                  </TabsPanel>
                ))}
              </Tabs>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
