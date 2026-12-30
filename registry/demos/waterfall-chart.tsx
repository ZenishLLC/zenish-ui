"use client";

import { WaterfallChart } from "@/components/charts/waterfall-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { id: "start", label: "Start", value: 84000 },
  { id: "new", label: "New", value: 22500 },
  { id: "expand", label: "Expand", value: 11800 },
  { id: "contract", label: "Contract", value: -5400 },
  { id: "churn", label: "Churn", value: -7900 },
  { id: "end", label: "End", value: 0, total: true },
];

export default function WaterfallChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Net ARR bridge</CardTitle>
        <CardDescription>Quarterly movement from opening to closing</CardDescription>
        <CardAction>
          <Badge tone="success">+$21K</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <WaterfallChart data={data} format="currency" height={200} label="Quarterly net ARR waterfall" />
      </CardContent>
    </Card>
  );
}
