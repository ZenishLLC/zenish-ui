"use client";

import { IsometricBarChart } from "@/components/charts/isometric-bar-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { id: "q1", label: "Q1", value: 42 },
  { id: "q2", label: "Q2", value: 58 },
  { id: "q3", label: "Q3", value: 51 },
  { id: "q4", label: "Q4", value: 76 },
  { id: "q5", label: "Q1 27", value: 89 },
];

export default function IsometricBarChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Books printed</CardTitle>
        <CardDescription>Thousands per quarter</CardDescription>
      </CardHeader>
      <CardContent>
        <IsometricBarChart
          data={data}
          format={(v) => `${Math.round(v)}K`}
          height={208}
          label="Books printed per quarter"
        />
      </CardContent>
    </Card>
  );
}
