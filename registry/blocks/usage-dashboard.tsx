"use client";

import { useState } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { BarList, type BarListItem } from "@/components/charts/bar-list";
import { Alert } from "@/components/ui/alert";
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
const defaultDaily = Array.from({ length: 14 }, (_, i) => ({
  day: `Feb ${i + 11}`,
  large: Math.round((2.4 + Math.sin(i * 0.9) * 0.9 + i * 0.09) * 10) / 10,
  fast: Math.round((5.2 + Math.cos(i * 0.7) * 1.6 + i * 0.16) * 10) / 10,
  embed: Math.round((1.6 + Math.sin(i * 1.4) * 0.6) * 10) / 10,
}));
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
  { id: "name", header: "Key", sort: (row) => row.name, cell: (row) => <span className="font-mono text-xs">{row.name}</span> },
  { id: "owner", header: "Owner", sort: (row) => row.owner, cell: (row) => row.owner },
  { id: "used", header: "Last used", cell: (row) => <span className="text-muted-foreground">{row.lastUsed}</span> },
  { id: "requests", header: "Requests", numeric: true, sort: (row) => row.requests, cell: (row) => row.requests.toLocaleString("en-US") },
  { id: "cost", header: "Cost", numeric: true, sort: (row) => row.cost, cell: (row) => <span className="font-medium">{money(row.cost)}</span> },
];

export function UsageDashboard({ models = defaultModels, daily = defaultDaily, limit = 500, resetsOn = "March 1", projects = defaultProjects, keys = defaultKeys, onRaiseLimit }: UsageDashboardProps) {
  const [unit, setUnit] = useState<"cost" | "tokens">("cost");
  const spent = projects.reduce((sum, project) => sum + project.value, 0);
  const share = spent / limit;
  const data = daily.map((row) => ({ day: row.day, ...Object.fromEntries(models.map((model) => [model.key, unit === "cost" ? Number(row[model.key]) * model.price : Number(row[model.key])])) }));
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-1">
        <h1 className="text-xl font-medium tracking-tight">Usage</h1>
        <p className="text-muted-foreground">Resets on {resetsOn}</p>
      </header>
      {share >= 0.8 ? (
        <Alert tone="warning" title={`You have used ${Math.round(share * 100)}% of this month's limit`} action={<Button size="sm" onClick={onRaiseLimit}>Raise limit</Button>}>
          Requests stop when you reach {money(limit)}.
        </Alert>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Daily use by model</CardTitle>
            <CardDescription>{unit === "cost" ? "Dollars" : "Millions of tokens"}</CardDescription>
            <CardAction>
              <SegmentedControl size="sm" aria-label="Unit" value={unit} onValueChange={setUnit} options={[{ value: "cost", label: "Cost" }, { value: "tokens", label: "Tokens" }]} />
            </CardAction>
          </CardHeader>
          <CardContent>
            <BarChart label="Daily use by model" layout="stacked" data={data} index="day" series={models.map(({ key, label }) => ({ key, label }))} format={unit === "cost" ? "currency" : (value) => `${Math.round(value * 10) / 10}M`} height={284} />
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardContent>
            <p className="text-[13px] text-muted-foreground">Spent this month</p>
            <p className="mt-1 text-3xl font-medium tracking-tight tabular-nums">{money(spent)}</p>
            <Progress className="mt-4" aria-label="Monthly limit" value={Math.min(100, share * 100)} tone={share >= 1 ? "destructive" : share >= 0.8 ? "warning" : "brand"} />
            <p className="mt-2 text-xs text-muted-foreground tabular-nums">{money(Math.max(0, limit - spent))} left of {money(limit)}</p>
            <h2 className="mt-6 mb-3 text-sm font-medium">By project</h2>
            <BarList label="Cost by project" data={projects} format="currency" />
          </CardContent>
        </Card>
      </div>
      <section aria-labelledby="api-keys" className="min-w-0 pt-2">
        <h2 id="api-keys" className="mb-2.5 text-sm font-medium">By API key</h2>
        <DataTable rows={keys} columns={columns} getId={(row) => row.id} defaultSort={{ id: "cost", desc: true }} />
      </section>
    </div>
  );
}
