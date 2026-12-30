"use client";

import { BumpChart } from "@/components/charts/bump-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { q: "Q1", search: 3, billing: 1, auth: 2, sync: 4 },
  { q: "Q2", search: 2, billing: 1, auth: 3, sync: 4 },
  { q: "Q3", search: 1, billing: 2, auth: 4, sync: 3 },
  { q: "Q4", search: 1, billing: 3, auth: 4, sync: 2 },
  { q: "Q1'", search: 2, billing: 3, auth: 4, sync: 1 },
];

const series = [
  { key: "sync", label: "Sync" },
  { key: "search", label: "Search" },
  { key: "billing", label: "Billing" },
  { key: "auth", label: "Auth" },
];

export default function BumpChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>CPU rank by service</CardTitle>
        <CardDescription>Quarterly share ranking (#1 highest utilization)</CardDescription>
        <CardAction>
          <Badge tone="outline">Top 4</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <BumpChart data={data} series={series} index="q" height={194} label="Service CPU rank progression" />
      </CardContent>
    </Card>
  );
}
