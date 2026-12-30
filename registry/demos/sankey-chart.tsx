"use client";

import { SankeyChart } from "@/components/charts/sankey-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const nodes = [
  { id: "direct", label: "Direct" },
  { id: "search", label: "Search" },
  { id: "docs", label: "Docs" },
  { id: "trial", label: "Trial" },
  { id: "paid", label: "Paid" },
  { id: "churn", label: "Exit" },
];

const links = [
  { source: "direct", target: "docs", value: 420 },
  { source: "direct", target: "trial", value: 310 },
  { source: "search", target: "docs", value: 580 },
  { source: "search", target: "trial", value: 210 },
  { source: "docs", target: "trial", value: 640 },
  { source: "docs", target: "churn", value: 360 },
  { source: "trial", target: "paid", value: 780 },
  { source: "trial", target: "churn", value: 380 },
];

export default function SankeyChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Acquisition flow</CardTitle>
        <CardDescription>Weekly visitor journeys through onboarding</CardDescription>
        <CardAction>
          <Badge tone="outline">1,520 visits</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <SankeyChart nodes={nodes} links={links} height={212} label="Weekly acquisition flow" />
      </CardContent>
    </Card>
  );
}
