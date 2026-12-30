"use client";

import { BumpChart } from "@/components/charts/bump-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { q: "Winter", search: 3, billing: 1, auth: 2, sync: 4 },
  { q: "Spring", search: 2, billing: 1, auth: 3, sync: 4 },
  { q: "Summer", search: 1, billing: 2, auth: 4, sync: 3 },
  { q: "Autumn", search: 1, billing: 3, auth: 4, sync: 2 },
  { q: "Now", search: 2, billing: 3, auth: 4, sync: 1 },
];

const series = [
  { key: "sync", label: "Cold brew" },
  { key: "search", label: "Cortado" },
  { key: "billing", label: "Flat white" },
  { key: "auth", label: "Chai" },
];

export default function BumpChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Most ordered drinks</CardTitle>
        <CardDescription>Rank by season</CardDescription>
      </CardHeader>
      <CardContent>
        <BumpChart data={data} series={series} index="q" height={194} label="Drinks ranked by season" />
      </CardContent>
    </Card>
  );
}
