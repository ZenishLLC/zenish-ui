"use client";

import { Gauge } from "@/components/charts/gauge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function GaugeDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Reservoir</CardTitle>
      </CardHeader>
      <CardContent>
        <Gauge
          value={72.4}
          min={0}
          max={100}
          target={80}
          format="percent"
          caption="Summer target is 80%"
          tone="brand"
          height={184}
          label="Reservoir level"
        />
      </CardContent>
    </Card>
  );
}
