"use client";

import { Gauge } from "@/components/charts/gauge";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function GaugeDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Cluster saturation</CardTitle>
        <CardDescription>Peak CPU allocation vs 80% target ceiling</CardDescription>
        <CardAction>
          <Badge tone="brand">Target 80%</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Gauge
          value={72.4}
          min={0}
          max={100}
          target={80}
          format="percent"
          caption="CPU headroom ok"
          tone="brand"
          height={196}
          label="Cluster CPU saturation"
        />
      </CardContent>
    </Card>
  );
}
