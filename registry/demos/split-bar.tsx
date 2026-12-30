"use client";

import { SplitBar } from "@/components/charts/split-bar";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { key: "compute", label: "Compute", value: 4820 },
  { key: "database", label: "Database", value: 2640 },
  { key: "bandwidth", label: "Bandwidth", value: 1490 },
  { key: "storage", label: "Storage", value: 850 },
];

export default function SplitBarDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Monthly bill breakdown</CardTitle>
        <CardDescription>Current cycle spend across services</CardDescription>
        <CardAction>
          <Badge tone="outline">$9.8K</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <SplitBar data={data} format="currency" height={172} label="Monthly bill breakdown" />
      </CardContent>
    </Card>
  );
}
