"use client";

import { RadarChart } from "@/components/charts/radar-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { metric: "Body", current: 88, previous: 72 },
  { metric: "Sweetness", current: 82, previous: 68 },
  { metric: "Acidity", current: 58, previous: 84 },
  { metric: "Aroma", current: 91, previous: 64 },
  { metric: "Finish", current: 95, previous: 89 },
  { metric: "Balance", current: 72, previous: 86 },
];

const series = [
  { key: "current", label: "Huila" },
  { key: "previous", label: "Sidamo" },
];

export default function RadarChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Two roasts, side by side</CardTitle>
        <CardDescription>Scored by six tasters</CardDescription>
      </CardHeader>
      <CardContent>
        <RadarChart
          data={data}
          series={series}
          index="metric"
          max={100}
          height={208}
          label="Taste scores of two roasts"
        />
      </CardContent>
    </Card>
  );
}
