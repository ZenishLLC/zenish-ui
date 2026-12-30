"use client";

import { RadialChart } from "@/components/charts/radial-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { key: "availability", label: "Availability", value: 99.4, max: 100 },
  { key: "cache", label: "Cache hit", value: 84.2, max: 100 },
  { key: "budget", label: "Error budget", value: 68.5, max: 100 },
];

export default function RadialChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Service level attainment</CardTitle>
        <CardDescription>30-day rolling SLO progress</CardDescription>
        <CardAction>
          <Badge tone="success" dot>
            On track
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <RadialChart
          data={data}
          format="percent"
          height={196}
          label="Service level attainment"
        />
      </CardContent>
    </Card>
  );
}
