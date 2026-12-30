"use client";

import { LineChart } from "@/components/charts/line-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { day: "Mon", p95: 142, baseline: 178 },
  { day: "Tue", p95: 138, baseline: 174 },
  { day: "Wed", p95: 156, baseline: 180 },
  { day: "Thu", p95: 129, baseline: 172 },
  { day: "Fri", p95: 121, baseline: 168 },
  { day: "Sat", p95: 114, baseline: 160 },
  { day: "Sun", p95: 118, baseline: 164 },
];

const series = [
  { key: "p95", label: "This week" },
  { key: "baseline", label: "Prior 30d avg", comparison: true },
];

export default function LineChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Edge latency (P95)</CardTitle>
        <CardDescription>Milliseconds across primary regions</CardDescription>
        <CardAction>
          <Badge tone="brand">118 ms</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <LineChart
          data={data}
          series={series}
          index="day"
          format={(v) => `${Math.round(v)} ms`}
          dots
          height={200}
          label="Edge P95 latency compared to 30-day average"
        />
      </CardContent>
    </Card>
  );
}
