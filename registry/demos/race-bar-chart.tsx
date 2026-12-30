"use client";

import { RaceBarChart } from "@/components/charts/race-bar-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const entities = [
  { key: "edge", label: "Edge" },
  { key: "workers", label: "Workers" },
  { key: "db", label: "Database" },
  { key: "queues", label: "Queues" },
];

const frames = [
  { period: "2022", values: { edge: 120, workers: 210, db: 280, queues: 95 } },
  { period: "2023", values: { edge: 240, workers: 290, db: 310, queues: 160 } },
  { period: "2024", values: { edge: 410, workers: 370, db: 340, queues: 230 } },
  { period: "2025", values: { edge: 560, workers: 480, db: 390, queues: 340 } },
  { period: "2026", values: { edge: 720, workers: 590, db: 420, queues: 490 } },
];

export default function RaceBarChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Platform throughput race</CardTitle>
        <CardDescription>Millions of daily events processed by tier</CardDescription>
        <CardAction>
          <Badge tone="brand">Interactive</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <RaceBarChart
          frames={frames}
          entities={entities}
          format={(v) => `${Math.round(v)}M`}
          height={206}
          label="Platform throughput race by tier"
        />
      </CardContent>
    </Card>
  );
}
