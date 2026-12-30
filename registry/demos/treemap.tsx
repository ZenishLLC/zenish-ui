"use client";

import { Treemap } from "@/components/charts/treemap";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { id: "pg", label: "Postgres", value: 420, group: "Data" },
  { id: "obj", label: "Object Store", value: 290, group: "Data" },
  { id: "k8s", label: "Compute", value: 360, group: "Runtime" },
  { id: "edge", label: "Edge Workers", value: 185, group: "Runtime" },
  { id: "logs", label: "Log Archive", value: 140, group: "Observability" },
  { id: "traces", label: "Traces", value: 95, group: "Observability" },
  { id: "cdn", label: "Egress", value: 115, group: "Network" },
];

export default function TreemapDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Cloud spend allocation</CardTitle>
        <CardDescription>Monthly cost by subsystem in USD</CardDescription>
        <CardAction>
          <Badge tone="outline">$1.6K / mo</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Treemap data={data} format="currency" height={214} label="Monthly cloud spend treemap" />
      </CardContent>
    </Card>
  );
}
