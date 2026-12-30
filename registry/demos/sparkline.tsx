"use client";

import { Sparkline } from "@/components/charts/sparkline";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardHeader, CardInset, CardTitle } from "@/components/ui/card";

const rows = [
  {
    name: "Requests / min",
    value: "14.2K",
    delta: "+12%",
    tone: "success" as const,
    variant: "area" as const,
    color: "var(--chart-1)",
    data: [9200, 9800, 10400, 10100, 11800, 12600, 13100, 12900, 13700, 14200],
  },
  {
    name: "P95 latency",
    value: "118 ms",
    delta: "-9%",
    tone: "brand" as const,
    variant: "line" as const,
    color: "var(--chart-2)",
    data: [148, 142, 139, 145, 134, 128, 131, 124, 120, 118],
  },
  {
    name: "Queue depth",
    value: "42",
    delta: "Stable",
    tone: "neutral" as const,
    variant: "bar" as const,
    color: "var(--chart-3)",
    data: [28, 35, 52, 46, 39, 44, 61, 48, 38, 42],
  },
];

export default function SparklineDemo() {
  return (
    <Card variant="tray" className="w-full max-w-[448px]">
      <CardHeader className="px-3 pt-2.5 pb-1.5">
        <CardTitle>Live telemetry</CardTitle>
        <CardAction>
          <Badge tone="success" dot="pulse">
            Healthy
          </Badge>
        </CardAction>
      </CardHeader>
      <div className="flex flex-col gap-1">
        {rows.map((row) => (
          <CardInset key={row.name} className="grid grid-cols-[1fr_116px] items-center gap-3 py-2.5">
            <div className="min-w-0">
              <div className="text-xs text-muted-foreground">{row.name}</div>
              <div className="mt-0.5 flex items-center gap-2">
                <span className="text-sm font-semibold tabular-nums">{row.value}</span>
                <Badge tone={row.tone} size="sm">
                  {row.delta}
                </Badge>
              </div>
            </div>
            <Sparkline data={row.data} variant={row.variant} color={row.color} height={36} label={row.name} />
          </CardInset>
        ))}
      </div>
    </Card>
  );
}
