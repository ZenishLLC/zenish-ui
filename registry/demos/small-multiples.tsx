"use client";

import { SmallMultiples } from "@/components/charts/small-multiples";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const xLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const data = [
  { id: "us", label: "Central", values: [310, 340, 380, 360, 410, 290, 275] },
  { id: "eu", label: "Riverside", values: [260, 295, 320, 315, 340, 210, 195] },
  { id: "ap", label: "Northgate", values: [180, 210, 225, 240, 265, 220, 205] },
  { id: "uk", label: "Hillside", values: [140, 155, 175, 165, 190, 125, 115] },
];

export default function SmallMultiplesDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Visitors by branch</CardTitle>
        <CardDescription>Same scale, so sizes compare</CardDescription>
      </CardHeader>
      <CardContent>
        <SmallMultiples
          data={data}
          xLabels={xLabels}
          format={(v) => `${Math.round(v)}`}
          height={208}
          label="Visitors by branch this week"
        />
      </CardContent>
    </Card>
  );
}
