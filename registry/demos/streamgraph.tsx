"use client";

import { Streamgraph } from "@/components/charts/streamgraph";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { month: "Jan", web: 28, ios: 18, cli: 12, api: 22 },
  { month: "Feb", web: 32, ios: 21, cli: 15, api: 25 },
  { month: "Mar", web: 30, ios: 26, cli: 18, api: 29 },
  { month: "Apr", web: 35, ios: 28, cli: 24, api: 34 },
  { month: "May", web: 31, ios: 25, cli: 29, api: 38 },
  { month: "Jun", web: 36, ios: 30, cli: 33, api: 44 },
  { month: "Jul", web: 34, ios: 27, cli: 36, api: 48 },
];

const series = [
  { key: "api", label: "API" },
  { key: "web", label: "Web" },
  { key: "ios", label: "Mobile" },
  { key: "cli", label: "CLI" },
];

export default function StreamgraphDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Client traffic rhythm</CardTitle>
        <CardDescription>Daily active sessions in thousands by surface</CardDescription>
        <CardAction>
          <Badge tone="outline">7 months</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Streamgraph
          data={data}
          series={series}
          index="month"
          format={(v) => `${Math.round(v)}K`}
          height={196}
          label="Client traffic streamgraph"
        />
      </CardContent>
    </Card>
  );
}
