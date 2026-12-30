"use client";

import { BarChart } from "@/components/charts/bar-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { region: "US-East", compute: 420, storage: 190 },
  { region: "EU-West", compute: 360, storage: 165 },
  { region: "AP-South", compute: 295, storage: 140 },
  { region: "US-West", compute: 330, storage: 155 },
  { region: "EU-North", compute: 240, storage: 110 },
];

const series = [
  { key: "compute", label: "Compute" },
  { key: "storage", label: "Storage" },
];

export default function BarChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Cluster spend by region</CardTitle>
        <CardDescription>Daily infrastructure cost in USD</CardDescription>
        <CardAction>
          <Badge tone="outline">5 regions</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <BarChart
          data={data}
          series={series}
          index="region"
          format="currency"
          layout="grouped"
          height={200}
          label="Daily cluster spend by region"
        />
      </CardContent>
    </Card>
  );
}
