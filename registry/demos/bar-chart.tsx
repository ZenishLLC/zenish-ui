"use client";

import { BarChart } from "@/components/charts/bar-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { station: "Harbor", morning: 420, evening: 310 },
  { station: "Market", morning: 260, evening: 385 },
  { station: "Museum", morning: 115, evening: 240 },
  { station: "Airport", morning: 330, evening: 205 },
  { station: "Park", morning: 90, evening: 280 },
];

const series = [
  { key: "morning", label: "Morning" },
  { key: "evening", label: "Evening" },
];

export default function BarChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Bike trips by station</CardTitle>
        <CardDescription>Morning and evening, on a weekday</CardDescription>
      </CardHeader>
      <CardContent>
        <BarChart
          data={data}
          series={series}
          index="station"
          format="number"
          layout="grouped"
          height={200}
          label="Bike trips by station, morning and evening"
        />
      </CardContent>
    </Card>
  );
}
