"use client";

import { NetworkGraph } from "@/components/charts/network-graph";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const nodes = [
  { id: "gw", label: "Gateway", group: "Edge", weight: 5 },
  { id: "auth", label: "Auth", group: "Core", weight: 4 },
  { id: "billing", label: "Billing", group: "Core", weight: 3 },
  { id: "search", label: "Search", group: "Core", weight: 3 },
  { id: "pg", label: "Postgres", group: "Data", weight: 4 },
  { id: "redis", label: "Cache", group: "Data", weight: 3 },
  { id: "queue", label: "Queue", group: "Data", weight: 2 },
];

const edges = [
  { source: "gw", target: "auth" },
  { source: "gw", target: "billing" },
  { source: "gw", target: "search" },
  { source: "auth", target: "redis" },
  { source: "auth", target: "pg" },
  { source: "billing", target: "pg" },
  { source: "billing", target: "queue" },
  { source: "search", target: "redis" },
  { source: "queue", target: "pg" },
];

const groups = [
  { key: "Edge", label: "Edge" },
  { key: "Core", label: "Core" },
  { key: "Data", label: "Data" },
];

export default function NetworkGraphDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Service dependency graph</CardTitle>
        <CardDescription>Hover or step through nodes to highlight calls</CardDescription>
        <CardAction>
          <Badge tone="outline">7 nodes</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <NetworkGraph
          nodes={nodes}
          edges={edges}
          groups={groups}
          height={204}
          label="Service dependency network graph"
        />
      </CardContent>
    </Card>
  );
}
