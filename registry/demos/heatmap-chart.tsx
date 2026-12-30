"use client";

import { HeatmapChart, type HeatmapCell } from "@/components/charts/heatmap-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const hours = ["00h", "04h", "08h", "12h", "16h", "20h"];
const matrix = [
  [12, 18, 54, 82, 76, 38],
  [14, 16, 61, 91, 84, 42],
  [11, 20, 65, 96, 88, 45],
  [15, 19, 59, 89, 80, 41],
  [10, 14, 48, 72, 62, 29],
];

const data: HeatmapCell[] = days.flatMap((row, ri) =>
  hours.map((col, ci) => ({ row, col, value: matrix[ri]![ci]! })),
);

export default function HeatmapChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Deploy frequency by hour</CardTitle>
        <CardDescription>Production releases per 4-hour window (UTC)</CardDescription>
        <CardAction>
          <Badge tone="brand">Peak 12h</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <HeatmapChart
          data={data}
          rows={days}
          columns={hours}
          height={188}
          label="Deploy frequency heatmap by weekday and hour"
        />
      </CardContent>
    </Card>
  );
}
