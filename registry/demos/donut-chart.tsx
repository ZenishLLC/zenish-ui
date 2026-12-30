"use client";

import { DonutChart } from "@/components/charts/donut-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { key: "api", label: "API Gateway", value: 48200 },
  { key: "workers", label: "Workers", value: 31400 },
  { key: "storage", label: "Object Store", value: 18900 },
  { key: "search", label: "Search Index", value: 12100 },
];

export default function DonutChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Request volume by service</CardTitle>
        <CardDescription>Last 24 hours across production</CardDescription>
        <CardAction>
          <Badge tone="outline">24h</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <DonutChart
          data={data}
          format="compact"
          centerLabel="Requests"
          height={196}
          label="Request volume share by service"
        />
      </CardContent>
    </Card>
  );
}
