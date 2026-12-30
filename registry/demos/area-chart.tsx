"use client";

import { AreaChart } from "@/components/charts/area-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { month: "Jan", organic: 18400, referral: 9200 },
  { month: "Feb", organic: 21100, referral: 10800 },
  { month: "Mar", organic: 19800, referral: 12400 },
  { month: "Apr", organic: 24900, referral: 13600 },
  { month: "May", organic: 28200, referral: 15100 },
  { month: "Jun", organic: 31600, referral: 16800 },
  { month: "Jul", organic: 29400, referral: 18200 },
  { month: "Aug", organic: 35800, referral: 19500 },
];

const series = [
  { key: "organic", label: "Organic" },
  { key: "referral", label: "Referral" },
];

export default function AreaChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Monthly recurring revenue</CardTitle>
        <CardDescription>Net expansion by channel</CardDescription>
        <CardAction>
          <Badge tone="success">+18.4%</Badge>
        </CardAction>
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
          label="Monthly recurring revenue by channel"
        />
      </CardContent>
    </Card>
  );
}
