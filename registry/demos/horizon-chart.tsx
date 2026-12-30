"use client";

import { HorizonChart } from "@/components/charts/horizon-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const xLabels = ["00h", "02h", "04h", "06h", "08h", "10h", "12h", "14h", "16h", "18h", "20h", "22h"];
const data = [
  { id: "us", label: "US-East", values: [-4, -8, -12, -5, 6, 18, 29, 34, 24, 14, 5, -2] },
  { id: "eu", label: "EU-West", values: [2, 8, 19, 31, 28, 22, 12, 4, -6, -11, -8, -3] },
  { id: "ap", label: "AP-South", values: [22, 32, 26, 14, 4, -7, -14, -10, -4, 6, 15, 24] },
  { id: "ca", label: "CA-Cent", values: [-6, -10, -9, -2, 8, 16, 25, 21, 15, 8, -1, -5] },
];

export default function HorizonChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Latency delta vs SLA</CardTitle>
        <CardDescription>Folded 3-band deviation in milliseconds (24h)</CardDescription>
        <CardAction>
          <Badge tone="outline">±35 ms</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <HorizonChart
          data={data}
          xLabels={xLabels}
          format={(v) => `${Math.round(v)} ms`}
          height={196}
          label="Latency delta horizon chart across regions"
        />
      </CardContent>
    </Card>
  );
}
