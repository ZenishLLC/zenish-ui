"use client";

import { ConnectedScatter } from "@/components/charts/connected-scatter";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { period: "Q1 '24", x: 185, y: 62 },
  { period: "Q2 '24", x: 168, y: 69 },
  { period: "Q3 '24", x: 152, y: 74 },
  { period: "Q4 '24", x: 138, y: 78 },
  { period: "Q1 '25", x: 126, y: 84 },
  { period: "Q2 '25", x: 112, y: 89 },
  { period: "Q3 '25", x: 96, y: 93 },
];

export default function ConnectedScatterDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Efficiency trajectory</CardTitle>
        <CardDescription>Cost per 1M calls vs cache hit rate by quarter</CardDescription>
        <CardAction>
          <Badge tone="success">-48% cost</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ConnectedScatter
          data={data}
          xLabel="Unit cost"
          yLabel="Cache hit"
          xFormat="currency"
          yFormat="percent"
          height={204}
          label="Unit cost and cache hit trajectory over time"
        />
      </CardContent>
    </Card>
  );
}
