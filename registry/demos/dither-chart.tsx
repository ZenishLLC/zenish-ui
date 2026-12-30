"use client";

import { DitherChart } from "@/components/charts/dither-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { label: "Mon", value: 38 },
  { label: "Tue", value: 54 },
  { label: "Wed", value: 71 },
  { label: "Thu", value: 64 },
  { label: "Fri", value: 88 },
  { label: "Sat", value: 46 },
  { label: "Sun", value: 41 },
];

export default function DitherChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Build minutes consumed</CardTitle>
        <CardDescription>Ordered Bayer-dithered daily CI workload</CardDescription>
        <CardAction>
          <Badge tone="outline">402 min</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <DitherChart
          data={data}
          format={(v) => `${Math.round(v)}m`}
          height={204}
          label="Daily CI build minutes dither chart"
        />
      </CardContent>
    </Card>
  );
}
