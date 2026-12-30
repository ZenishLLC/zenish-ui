"use client";

import { WaterfallChart } from "@/components/charts/waterfall-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { id: "start", label: "Start", value: 84000 },
  { id: "new", label: "Sales", value: 22500 },
  { id: "expand", label: "Grants", value: 11800 },
  { id: "contract", label: "Rent", value: -5400 },
  { id: "churn", label: "Wages", value: -7900 },
  { id: "end", label: "End", value: 0, total: true },
];

export default function WaterfallChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Cash this quarter</CardTitle>
      </CardHeader>
      <CardContent>
        <WaterfallChart data={data} format="currency" height={200} label="Cash movement this quarter" />
      </CardContent>
    </Card>
  );
}
