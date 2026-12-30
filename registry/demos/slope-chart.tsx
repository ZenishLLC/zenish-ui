"use client";

import { SlopeChart } from "@/components/charts/slope-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { id: "ts", label: "TypeScript", start: 42, end: 68 },
  { id: "py", label: "Python", start: 54, end: 61 },
  { id: "go", label: "Go", start: 29, end: 39 },
  { id: "rb", label: "Ruby", start: 36, end: 22 },
  { id: "rs", label: "Rust", start: 14, end: 31 },
];

export default function SlopeChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>SDK adoption shift</CardTitle>
        <CardDescription>Share of active workspaces using each client</CardDescription>
        <CardAction>
          <Badge tone="brand">2024 → 2026</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <SlopeChart
          data={data}
          startLabel="2024"
          endLabel="2026"
          format="percent"
          height={206}
          label="SDK adoption shift from 2024 to 2026"
        />
      </CardContent>
    </Card>
  );
}
