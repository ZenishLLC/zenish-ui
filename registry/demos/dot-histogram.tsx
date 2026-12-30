"use client";

import { DotHistogram } from "@/components/charts/dot-histogram";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { label: "20ms", count: 2 },
  { label: "40ms", count: 5 },
  { label: "60ms", count: 9 },
  { label: "80ms", count: 12 },
  { label: "100ms", count: 8 },
  { label: "120ms", count: 5 },
  { label: "140ms", count: 3 },
  { label: "160ms", count: 2 },
  { label: "180ms", count: 1 },
];

export default function DotHistogramDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Query duration distribution</CardTitle>
        <CardDescription>Each dot represents one sampled endpoint</CardDescription>
        <CardAction>
          <Badge tone="brand">Mode 80ms</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <DotHistogram data={data} height={192} label="Query duration dot histogram" />
      </CardContent>
    </Card>
  );
}
