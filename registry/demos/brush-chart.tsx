"use client";

import { BrushChart } from "@/components/charts/brush-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createSeededRandom } from "@/lib/chart-utils";

const rng = createSeededRandom(101);
let level = 420;
const data = Array.from({ length: 30 }, (_, i) => {
  level = Math.max(240, Math.min(720, level + (rng() - 0.45) * 65));
  return { day: `Mar ${i + 1}`, people: Math.round(level) };
});

const series = [{ key: "people", label: "Visitors" }];

export default function BrushChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Museum visitors</CardTitle>
        <CardDescription>Drag the handles to look closer</CardDescription>
      </CardHeader>
      <CardContent>
        <BrushChart
          data={data}
          series={series}
          index="day"
          defaultValue={[10, 29]}
          format={(v) => `${Math.round(v)}`}
          height={216}
          label="Museum visitors by day"
        />
      </CardContent>
    </Card>
  );
}
