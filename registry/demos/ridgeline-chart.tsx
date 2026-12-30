"use client";

import { RidgelineChart } from "@/components/charts/ridgeline-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const xLabels = ["00h", "03h", "06h", "09h", "12h", "15h", "18h", "21h", "24h"];
const data = [
  { id: "us", label: "US-East", values: [6, 4, 8, 28, 56, 64, 48, 24, 10] },
  { id: "eu", label: "EU-West", values: [12, 22, 46, 62, 54, 34, 18, 10, 8] },
  { id: "ap", label: "AP-South", values: [42, 58, 52, 30, 16, 12, 18, 26, 36] },
  { id: "sa", label: "SA-East", values: [5, 4, 7, 22, 40, 46, 38, 19, 8] },
];

export default function RidgelineChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Traffic density by region</CardTitle>
        <CardDescription>Hourly request curve normalized across UTC</CardDescription>
        <CardAction>
          <Badge tone="outline">4 regions</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <RidgelineChart
          data={data}
          xLabels={xLabels}
          format={(v) => `${Math.round(v)}K req`}
          height={208}
          label="Regional traffic density curves"
        />
      </CardContent>
    </Card>
  );
}
