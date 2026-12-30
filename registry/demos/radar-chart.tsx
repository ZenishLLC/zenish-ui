"use client";

import { RadarChart } from "@/components/charts/radar-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { metric: "Latency", current: 88, previous: 72 },
  { metric: "Throughput", current: 82, previous: 68 },
  { metric: "Memory", current: 76, previous: 80 },
  { metric: "Cold start", current: 91, previous: 64 },
  { metric: "Reliability", current: 95, previous: 89 },
  { metric: "Cost", current: 79, previous: 74 },
];

const series = [
  { key: "current", label: "v2.4 release" },
  { key: "previous", label: "v2.3 baseline" },
];

export default function RadarChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Runtime profile</CardTitle>
        <CardDescription>Normalized benchmark score out of 100</CardDescription>
        <CardAction>
          <Badge tone="brand">v2.4</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <RadarChart
          data={data}
          series={series}
          index="metric"
          max={100}
          height={208}
          label="Runtime benchmark profile comparing v2.4 and v2.3"
        />
      </CardContent>
    </Card>
  );
}
