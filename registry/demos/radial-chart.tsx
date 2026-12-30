"use client";

import { RadialChart } from "@/components/charts/radial-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { key: "availability", label: "Funds raised", value: 92, max: 100 },
  { key: "cache", label: "Volunteers", value: 74, max: 100 },
  { key: "budget", label: "Grants filed", value: 60, max: 100 },
];

export default function RadialChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Goals this quarter</CardTitle>
      </CardHeader>
      <CardContent>
        <RadialChart
          data={data}
          format="percent"
          height={172}
          label="Goals this quarter"
        />
      </CardContent>
    </Card>
  );
}
