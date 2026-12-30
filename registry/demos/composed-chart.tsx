"use client";

import { ComposedChart } from "@/components/charts/composed-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { week: "W1", booked: 42000, forecast: 39000 },
  { week: "W2", booked: 48500, forecast: 44000 },
  { week: "W3", booked: 45200, forecast: 47000 },
  { week: "W4", booked: 54800, forecast: 51000 },
  { week: "W5", booked: 59100, forecast: 55000 },
  { week: "W6", booked: 64300, forecast: 59000 },
];

const series = [
  { key: "booked", label: "Booked", type: "bar" as const },
  { key: "forecast", label: "Forecast", type: "line" as const, dashed: true },
];

export default function ComposedChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Weekly bookings vs forecast</CardTitle>
        <CardDescription>Closed pipeline on one shared currency scale</CardDescription>
        <CardAction>
          <Badge tone="success">+9.0%</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ComposedChart
          data={data}
          series={series}
          index="week"
          format="currency"
          height={200}
          label="Weekly bookings against forecast"
        />
      </CardContent>
    </Card>
  );
}
