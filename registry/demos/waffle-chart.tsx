"use client";

import { WaffleChart } from "@/components/charts/waffle-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { key: "resolved", label: "Automated", value: 58 },
  { key: "assisted", label: "Assisted", value: 27 },
  { key: "escalated", label: "Escalated", value: 15 },
];

export default function WaffleChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Support resolution share</CardTitle>
        <CardDescription>Each cell represents 1% of weekly tickets</CardDescription>
        <CardAction>
          <Badge tone="success">85% fast</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <WaffleChart data={data} format="percent" height={192} label="Support resolution share" />
      </CardContent>
    </Card>
  );
}
