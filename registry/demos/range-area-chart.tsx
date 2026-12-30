"use client";

import { RangeAreaChart } from "@/components/charts/range-area-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { period: "Jan", actual: 42000, median: 42000, low: 42000, high: 42000, innerLow: 42000, innerHigh: 42000 },
  { period: "Feb", actual: 45800, median: 45800, low: 45800, high: 45800, innerLow: 45800, innerHigh: 45800 },
  { period: "Mar", actual: 49200, median: 49200, low: 49200, high: 49200, innerLow: 49200, innerHigh: 49200 },
  { period: "Apr", actual: 53100, median: 53100, low: 53100, high: 53100, innerLow: 53100, innerHigh: 53100 },
  { period: "May", median: 57400, low: 53000, high: 62100, innerLow: 55200, innerHigh: 59800 },
  { period: "Jun", median: 61900, low: 55200, high: 69400, innerLow: 58600, innerHigh: 65600 },
  { period: "Jul", median: 66800, low: 57800, high: 77200, innerLow: 62100, innerHigh: 71900 },
  { period: "Aug", median: 71500, low: 60100, high: 84800, innerLow: 65600, innerHigh: 78100 },
];

export default function RangeAreaChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Revenue forecast fan</CardTitle>
        <CardDescription>Observed ARR with 50% and 90% projection bands</CardDescription>
        <CardAction>
          <Badge tone="brand">Q2–Q3</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <RangeAreaChart
          data={data}
          format="currency"
          height={196}
          label="Revenue forecast fan with confidence bands"
        />
      </CardContent>
    </Card>
  );
}
