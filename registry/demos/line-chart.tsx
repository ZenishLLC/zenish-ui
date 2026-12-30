"use client";

import { LineChart } from "@/components/charts/line-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { day: "Mon", now: 42, before: 58 },
  { day: "Tue", now: 38, before: 54 },
  { day: "Wed", now: 51, before: 61 },
  { day: "Thu", now: 29, before: 52 },
  { day: "Fri", now: 24, before: 48 },
  { day: "Sat", now: 17, before: 40 },
  { day: "Sun", now: 19, before: 43 },
];

const series = [
  { key: "now", label: "This week" },
  { key: "before", label: "Last month", comparison: true },
];

export default function LineChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Time to first reply</CardTitle>
        <CardDescription>Support inbox, in minutes</CardDescription>
      </CardHeader>
      <CardContent>
        <LineChart
          data={data}
          series={series}
          index="day"
          format={(v) => `${Math.round(v)} min`}
          height={200}
          label="Time to first reply compared with last month"
        />
      </CardContent>
    </Card>
  );
}
