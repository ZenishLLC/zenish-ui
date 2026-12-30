"use client";

import { UptimeBars, type UptimeDay } from "@/components/charts/uptime-bars";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data: UptimeDay[] = Array.from({ length: 45 }, (_, i) => {
  const day = i + 1;
  if (day === 14) return { date: `Day ${day}`, status: "degraded", uptime: 98.4, note: "Elevated EU-West read latency (18m)." };
  if (day === 29) return { date: `Day ${day}`, status: "outage", uptime: 95.1, note: "Primary failover event (42m)." };
  if (day === 37) return { date: `Day ${day}`, status: "degraded", uptime: 99.1, note: "Queue backlog during deploy." };
  return { date: `Day ${day}`, status: "operational", uptime: 100 };
});

export default function UptimeBarsDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>api.northwind.example</CardTitle>
        <CardDescription>45-day availability across all edge regions</CardDescription>
        <CardAction>
          <Badge tone="success" dot>
            Operational
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <UptimeBars data={data} startLabel="45 days ago" endLabel="Today" height={96} label="API service uptime" />
      </CardContent>
    </Card>
  );
}
