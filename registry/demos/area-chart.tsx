"use client";

import { AreaChart } from "@/components/charts/area-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { month: "Jan", online: 18400, door: 9200 },
  { month: "Feb", online: 21100, door: 10800 },
  { month: "Mar", online: 19800, door: 12400 },
  { month: "Apr", online: 24900, door: 13600 },
  { month: "May", online: 28200, door: 15100 },
  { month: "Jun", online: 31600, door: 16800 },
  { month: "Jul", online: 29400, door: 18200 },
  { month: "Aug", online: 35800, door: 19500 },
];

const series = [
  { key: "online", label: "Online" },
  { key: "door", label: "At the door" },
];

export default function AreaChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Ticket sales</CardTitle>
        <CardDescription>Online and at the door</CardDescription>
      </CardHeader>
      <CardContent>
        <AreaChart
          data={data}
          series={series}
          index="month"
          format="currency"
          fill="gradient"
          stacked
          height={200}
          label="Ticket sales online and at the door"
        />
      </CardContent>
    </Card>
  );
}
