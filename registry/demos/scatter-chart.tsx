"use client";

import { ScatterChart, type ScatterPoint } from "@/components/charts/scatter-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data: ScatterPoint[] = [
  { id: "auth", label: "auth-service", x: 18, y: 94, size: 420, series: "core" },
  { id: "billing", label: "billing-api", x: 34, y: 86, size: 680, series: "core" },
  { id: "search", label: "search-node", x: 62, y: 74, size: 940, series: "core" },
  { id: "export", label: "pdf-export", x: 88, y: 61, size: 310, series: "batch" },
  { id: "ingest", label: "log-ingest", x: 48, y: 79, size: 1120, series: "batch" },
  { id: "notify", label: "mail-relay", x: 25, y: 91, size: 280, series: "edge" },
  { id: "cdn", label: "asset-proxy", x: 12, y: 97, size: 860, series: "edge" },
  { id: "hooks", label: "webhook-fan", x: 71, y: 68, size: 520, series: "batch" },
];

const series = [
  { key: "core", label: "Core" },
  { key: "edge", label: "Edge" },
  { key: "batch", label: "Batch" },
];

export default function ScatterChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Latency vs cache hit rate</CardTitle>
        <CardDescription>Bubble area represents requests per second</CardDescription>
        <CardAction>
          <Badge tone="outline">8 services</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ScatterChart
          data={data}
          series={series}
          xLabel="P95 latency"
          yLabel="Cache hit"
          sizeLabel="Throughput"
          xFormat={(v) => `${Math.round(v)} ms`}
          yFormat="percent"
          sizeFormat={(v) => `${Math.round(v)} rps`}
          height={204}
          label="Service latency against cache hit rate"
        />
      </CardContent>
    </Card>
  );
}
