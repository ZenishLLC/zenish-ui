"use client";

import { FunnelChart } from "@/components/charts/funnel-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { id: "visited", label: "Visited", value: 18400 },
  { id: "signup", label: "Product", value: 6820 },
  { id: "activated", label: "Bag", value: 3410 },
  { id: "invited", label: "Checkout", value: 1640 },
  { id: "converted", label: "Ordered", value: 920 },
];

export default function FunnelChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>From visit to order</CardTitle>
        <CardDescription>Last 30 days</CardDescription>
      </CardHeader>
      <CardContent>
        <FunnelChart data={data} height={212} label="From visit to order" />
      </CardContent>
    </Card>
  );
}
