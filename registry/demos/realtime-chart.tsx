"use client";

import { RealtimeChart } from "@/components/charts/realtime-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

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
        <CardTitle>Edge ingress stream</CardTitle>
        <CardDescription>Live megabits per second across POPs</CardDescription>
        <CardAction>
          <Badge tone="success" dot="pulse">
            Live
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <RealtimeChart
          initialData={initial}
          nextValue={nextPoint}
          unit="Mb/s"
          height={196}
          label="Live edge ingress bandwidth"
        />
      </CardContent>
    </Card>
  );
}
