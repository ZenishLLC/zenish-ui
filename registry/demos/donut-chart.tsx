"use client";

import { DonutChart } from "@/components/charts/donut-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { key: "find", label: "Search", value: 482 },
  { key: "friend", label: "A friend", value: 314 },
  { key: "maps", label: "Maps", value: 189 },
  { key: "press", label: "Press", value: 121 },
];

export default function DonutChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>How guests found us</CardTitle>
      </CardHeader>
      <CardContent>
        <DonutChart
          data={data}
          format="compact"
          centerLabel="Guests"
          height={176}
          label="How guests found us"
        />
      </CardContent>
    </Card>
  );
}
