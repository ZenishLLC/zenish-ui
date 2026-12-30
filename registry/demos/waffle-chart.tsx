"use client";

import { WaffleChart } from "@/components/charts/waffle-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { key: "resolved", label: "Transit", value: 58 },
  { key: "assisted", label: "Bike", value: 27 },
  { key: "escalated", label: "Car", value: 15 },
];

export default function WaffleChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>How people get here</CardTitle>
        <CardDescription>One square is one person in a hundred</CardDescription>
      </CardHeader>
      <CardContent>
        <WaffleChart data={data} format="percent" height={176} label="How people travel to the office" />
      </CardContent>
    </Card>
  );
}
