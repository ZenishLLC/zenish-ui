"use client";

import { DotHistogram } from "@/components/charts/dot-histogram";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { label: "20", count: 2 },
  { label: "40", count: 5 },
  { label: "60", count: 9 },
  { label: "80", count: 12 },
  { label: "100", count: 8 },
  { label: "120", count: 5 },
  { label: "140", count: 3 },
  { label: "160", count: 2 },
  { label: "180", count: 1 },
];

export default function DotHistogramDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Commute time</CardTitle>
        <CardDescription>Minutes each way, one dot per person</CardDescription>
      </CardHeader>
      <CardContent>
        <DotHistogram data={data} height={192} label="Commute time in minutes" />
      </CardContent>
    </Card>
  );
}
