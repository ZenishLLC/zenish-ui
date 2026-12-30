"use client";

import { DitherChart } from "@/components/charts/dither-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { label: "Mon", value: 38 },
  { label: "Tue", value: 54 },
  { label: "Wed", value: 71 },
  { label: "Thu", value: 64 },
  { label: "Fri", value: 88 },
  { label: "Sat", value: 46 },
  { label: "Sun", value: 41 },
];

export default function DitherChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Rain this week</CardTitle>
        <CardDescription>Millimeters a day</CardDescription>
      </CardHeader>
      <CardContent>
        <DitherChart
          data={data}
          format={(v) => `${Math.round(v)} mm`}
          height={204}
          label="Rain this week in millimeters"
        />
      </CardContent>
    </Card>
  );
}
