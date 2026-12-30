"use client";

import { RealtimeChart } from "@/components/charts/realtime-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const initial = [
  118, 122, 120, 125, 131, 128, 124, 129, 135, 133, 138, 141, 137, 134, 139, 144,
  142, 136, 132, 135, 140, 145, 143, 139, 137, 141, 146, 149, 145, 142, 144, 148,
];

function nextPoint(prev: number, tick: number) {
  const wave = Math.sin(tick * 0.55) * 6 + Math.cos(tick * 0.23) * 4;
  return Math.max(95, Math.min(185, Math.round(prev * 0.72 + (138 + wave) * 0.28)));
}

export default function RealtimeChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Solar output</CardTitle>
      </CardHeader>
      <CardContent>
        <RealtimeChart
          initialData={initial}
          nextValue={nextPoint}
          unit="kW"
          height={196}
          label="Live solar output"
        />
      </CardContent>
    </Card>
  );
}
