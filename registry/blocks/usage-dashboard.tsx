"use client";

import { useState } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { BarList, type BarListItem } from "@/components/charts/bar-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Progress } from "@/components/ui/progress";
import { SegmentedControl } from "@/components/ui/segmented-control";

export type UsageModel = { key: string; label: string; /** Dollars per million tokens. */ price: number };
export type UsageKey = { id: string; name: string; owner: string; lastUsed: string; requests: number; cost: number };
export type UsageDashboardProps = {
  models?: UsageModel[];
  /** Millions of tokens per model per day, keyed by model. */
  daily?: ({ day: string } & Record<string, string | number>)[];
  limit?: number;
  resetsOn?: string;
  projects?: BarListItem[];
  keys?: UsageKey[];
  onRaiseLimit?: () => void;
};

const defaultModels: UsageModel[] = [
  { key: "large", label: "Large", price: 9 },
  { key: "fast", label: "Fast", price: 1.2 },
  { key: "embed", label: "Embeddings", price: 0.1 },
];
const defaultDaily = ([
  [1.6, 4.4, 2], [1.9, 5.2, 1], [2.8, 6, 3], [3.4, 6.5, 2], [2.9, 5.2, 1], [1.3, 3.4, 2], [1.1, 3.5, 1],
  [2.5, 6.7, 2], [3.2, 7.1, 1], [2.8, 7.1, 1], [4, 8.9, 4], [3.9, 7.1, 3], [2.1, 5.5, 2], [1.7, 3.9, 1],
] as const).map(([large, fast, embed], i) => ({ day: `Feb ${i + 1}`, large, fast, embed }));
const defaultProjects: BarListItem[] = [
  { key: "support", label: "Support assistant", value: 214.2 },
  { key: "search", label: "Docs search", value: 96.4 },
  { key: "review", label: "Contract review", value: 71.9 },
  { key: "triage", label: "Ticket triage", value: 33.5 },
];
const defaultKeys: UsageKey[] = [
  { id: "k1", name: "support-prod", owner: "Mara Lindholm", lastUsed: "1 minute ago", requests: 184200, cost: 214.2 },
  { id: "k2", name: "docs-search", owner: "Jonas Weber", lastUsed: "4 minutes ago", requests: 402100, cost: 96.4 },
  { id: "k3", name: "legal-batch", owner: "Priya Raman", lastUsed: "Yesterday", requests: 2310, cost: 71.9 },
  { id: "k4", name: "triage-staging", owner: "Lee Chen", lastUsed: "3 days ago", requests: 18900, cost: 33.5 },
];
const money = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD" });
const columns: Column<UsageKey>[] = [
  {
    id: "name", header: "Key", sort: (row) => row.name,
    className: "max-sm:whitespace-normal max-sm:py-2",
    cell: (row) => (
      <>
        <span className="font-mono text-xs">{row.name}</span>
        <span className="mt-0.5 block text-xs text-muted-foreground sm:hidden">
          <span className="sr-only">Last used </span>{row.lastUsed}
        </span>
      </>
    ),
  },
  { id: "owner", header: "Owner", className: "max-sm:whitespace-normal", sort: (row) => row.owner, cell: (row) => row.owner },
  { id: "used", header: "Last used", className: "max-sm:hidden", cell: (row) => <span className="text-muted-foreground">{row.lastUsed}</span> },
  { id: "requests", header: "Requests", numeric: true, sort: (row) => row.requests, cell: (row) => row.requests.toLocaleString("en-US") },
  { id: "cost", header: "Cost", numeric: true, sort: (row) => row.cost, cell: (row) => <span className="font-medium">{money(row.cost)}</span> },
];

export function UsageDashboard({ models = defaultModels, daily = defaultDaily, limit = 500, resetsOn = "March 1", projects = defaultProjects, keys = defaultKeys, onRaiseLimit }: UsageDashboardProps) {
  const [unit, setUnit] = useState<"cost" | "tokens">("cost");
  const spent = projects.reduce((sum, project) => sum + project.value, 0);
  const share = limit > 0 ? spent / limit : 1;
  const data = daily.map((row) => ({ day: row.day, ...Object.fromEntries(models.map((model) => [model.key, unit === "cost" ? Number(row[model.key]) * model.price : Number(row[model.key])])) }));
  return (
    <div data-slot="usage-dashboard" className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Usage</h1>
          <p className="mt-1 text-sm text-muted-foreground">Monthly limit resets on {resetsOn}</p>
        </div>
        {onRaiseLimit && <Button variant={share >= 0.8 ? "primary" : "outline"} onClick={onRaiseLimit}>Raise limit</Button>}
      </header>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(20rem,1fr)]">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Daily usage by model</CardTitle>
            <CardDescription>{unit === "cost" ? "Cost in USD" : "Millions of tokens"}</CardDescription>
            <CardAction>
              <SegmentedControl size="sm" aria-label="Unit" value={unit} onValueChange={setUnit} options={[{ value: "cost", label: "Cost" }, { value: "tokens", label: "Tokens" }]} />
            </CardAction>
          </CardHeader>
          <CardContent>
            <BarChart label="Daily use by model" layout="stacked" data={data} index="day" series={models.map(({ key, label }) => ({ key, label }))} format={unit === "cost" ? "currency" : (value) => `${Math.round(value * 10) / 10}M`} height={286} />
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardContent>
            <h2 className="text-sm font-medium">Monthly spend</h2>
            <p className="mt-3 flex flex-wrap items-baseline gap-2 tabular-nums">
              <span className="text-3xl font-medium tracking-tight">{money(spent)}</span>
              <span className="text-sm text-muted-foreground">of {money(limit)}</span>
            </p>
            <Progress className="mt-4" aria-label="Monthly limit" value={Math.min(100, share * 100)} tone={share >= 1 ? "destructive" : share >= 0.8 ? "warning" : "brand"} />
            {share >= 0.8 ? (
              <div className="mt-3" role="status">
                <Badge dot tone={share >= 1 ? "destructive" : "warning"}>
                  You have used {Math.round(share * 100)}% of this month’s limit
                </Badge>
                <p className="mt-1 text-[13px] text-muted-foreground tabular-nums">
                  {share >= 1 ? "Requests are paused until the limit resets." : money(limit - spent) + " left before requests pause."}
                </p>
              </div>
            ) : (
              <p className="mt-3 text-[13px] text-muted-foreground tabular-nums">{money(limit - spent)} left this month</p>
            )}
            <h2 className="mt-6 mb-3 border-t pt-5 text-sm font-medium">Spend by project</h2>
            <BarList label="Cost by project" data={projects} format={money} />
          </CardContent>
        </Card>
      </div>
      <section aria-labelledby="api-keys" className="min-w-0">
        <h2 id="api-keys" className="mb-2.5 text-sm font-medium">Usage by API key</h2>
        <DataTable className="[--pad:1.25rem] max-sm:[&_tr>*]:px-1.5 max-sm:[&_tr>*:first-child]:ps-3 max-sm:[&_tr>*:last-child]:pe-3" rows={keys} columns={columns} getId={(row) => row.id} defaultSort={{ id: "cost", desc: true }} />
      </section>
    </div>
  );
}
