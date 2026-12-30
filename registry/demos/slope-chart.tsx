"use client";

import { SlopeChart } from "@/components/charts/slope-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { id: "ts", label: "Spanish", start: 42, end: 68 },
  { id: "py", label: "French", start: 54, end: 61 },
  { id: "go", label: "German", start: 29, end: 39 },
  { id: "rb", label: "Italian", start: 36, end: 22 },
  { id: "rs", label: "Korean", start: 14, end: 31 },
];

export default function SlopeChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Languages our readers speak</CardTitle>
      </CardHeader>
      <CardContent>
        <SlopeChart
          data={data}
          startLabel="2024"
          endLabel="2026"
          format="percent"
          height={206}
          label="Languages our readers speak, 2024 and 2026"
        />
      </CardContent>
    </Card>
  );
}
