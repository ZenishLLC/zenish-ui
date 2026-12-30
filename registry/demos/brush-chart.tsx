"use client";

import { BrushChart } from "@/components/charts/brush-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createSeededRandom } from "@/lib/chart-utils";

const rng = createSeededRandom(101);
let level = 420;
const data = Array.from({ length: 30 }, (_, i) => {
  level = Math.max(240, Math.min(720, level + (rng() - 0.45) * 65));
  return { day: `D${i + 1}`, rps: Math.round(level) };
});

const series = [{ key: "rps", label: "Requests / s" }];

export default function BrushChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>30-day API throughput</CardTitle>
        <CardDescription>Drag handles below to zoom any window</CardDescription>
        <CardAction>
          <Badge tone="brand">Zoomable</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <BrushChart
          data={data}
          series={series}
          index="day"
          defaultValue={[10, 29]}
          format={(v) => `${Math.round(v)} rps`}
          height={216}
          label="30-day API throughput with zoom brush"
        />
      </CardContent>
    </Card>
  );
}
