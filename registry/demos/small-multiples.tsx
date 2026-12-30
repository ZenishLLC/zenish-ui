"use client";

import { SmallMultiples } from "@/components/charts/small-multiples";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const xLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const data = [
  { id: "us", label: "US-East", values: [310, 340, 380, 360, 410, 290, 275] },
  { id: "eu", label: "EU-West", values: [260, 295, 320, 315, 340, 210, 195] },
  { id: "ap", label: "AP-South", values: [180, 210, 225, 240, 265, 220, 205] },
  { id: "uk", label: "UK-South", values: [140, 155, 175, 165, 190, 125, 115] },
];

export default function SmallMultiplesDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Regional throughput</CardTitle>
        <CardDescription>Shared scale with linked crosshair inspection</CardDescription>
        <CardAction>
          <Badge tone="outline">req / s</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <SmallMultiples
          data={data}
          xLabels={xLabels}
          format={(v) => `${Math.round(v)} rps`}
          height={208}
          label="Regional throughput small multiples"
        />
      </CardContent>
    </Card>
  );
}
