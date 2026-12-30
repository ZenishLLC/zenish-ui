"use client";

import { NetworkGraph } from "@/components/charts/network-graph";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const nodes = [
  { id: "gw", label: "Mara", group: "Studio", weight: 5 },
  { id: "auth", label: "Jonas", group: "Design", weight: 4 },
  { id: "billing", label: "Priya", group: "Design", weight: 3 },
  { id: "search", label: "Lee", group: "Design", weight: 3 },
  { id: "pg", label: "Ada", group: "Print", weight: 4 },
  { id: "redis", label: "Tomás", group: "Print", weight: 3 },
  { id: "queue", label: "Nia", group: "Print", weight: 2 },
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
  { key: "Studio", label: "Studio" },
  { key: "Design", label: "Design" },
  { key: "Print", label: "Print" },
];

export default function NetworkGraphDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Who works with whom</CardTitle>
        <CardDescription>Point at someone to see their team</CardDescription>
      </CardHeader>
      <CardContent>
        <NetworkGraph
          nodes={nodes}
          edges={edges}
          groups={groups}
          height={204}
          label="Who works with whom"
        />
      </CardContent>
    </Card>
  );
}
