"use client";

import { ConnectedScatter } from "@/components/charts/connected-scatter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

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
        <CardTitle>Price and demand</CardTitle>
        <CardDescription>One bike model, quarter by quarter</CardDescription>
      </CardHeader>
      <CardContent>
        <ConnectedScatter
          data={data}
          xLabel="Price"
          yLabel="Sold"
          xFormat={(v) => `$${Math.round(v)}0`}
          yFormat="number"
          height={204}
          label="Price against units sold by quarter"
        />
      </CardContent>
    </Card>
  );
}
