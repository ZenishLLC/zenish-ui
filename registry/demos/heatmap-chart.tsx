"use client";

import { HeatmapChart, type HeatmapCell } from "@/components/charts/heatmap-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const hours = ["6 am", "9 am", "12 pm", "3 pm", "6 pm", "9 pm"];
const matrix = [
  [62, 38, 54, 24, 82, 31],
  [58, 41, 49, 28, 91, 36],
  [66, 35, 57, 31, 96, 40],
  [54, 39, 52, 26, 87, 33],
  [44, 30, 47, 35, 58, 14],
];

const data: HeatmapCell[] = days.flatMap((row, ri) =>
  hours.map((col, ci) => ({ row, col, value: matrix[ri]![ci]! })),
);

export default function HeatmapChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Busiest hours</CardTitle>
        <CardDescription>Swimmers in the pool, on weekdays</CardDescription>
      </CardHeader>
      <CardContent>
        <HeatmapChart
          data={data}
          rows={days}
          columns={hours}
          height={188}
          label="Swimmers by weekday and hour"
        />
      </CardContent>
    </Card>
  );
}
