"use client";

import { SankeyChart } from "@/components/charts/sankey-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const nodes = [
  { id: "direct", label: "Direct" },
  { id: "search", label: "Search" },
  { id: "docs", label: "Menu" },
  { id: "trial", label: "Reserve" },
  { id: "paid", label: "Booked" },
  { id: "churn", label: "Left", color: "var(--muted-foreground)" },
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
        <CardTitle>From visit to reservation</CardTitle>
        <CardDescription>1,520 people last week</CardDescription>
      </CardHeader>
      <CardContent>
        <SankeyChart nodes={nodes} links={links} height={212} label="From visit to reservation" />
      </CardContent>
    </Card>
  );
}
