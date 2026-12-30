"use client";

import { ChordDiagram } from "@/components/charts/chord-diagram";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const groups = [
  { id: "us-east", label: "US-East" },
  { id: "eu-west", label: "EU-West" },
  { id: "ap-south", label: "AP-South" },
  { id: "us-west", label: "US-West" },
];

const matrix = [
  [0, 38, 18, 46],
  [34, 0, 29, 14],
  [21, 25, 0, 19],
  [42, 16, 22, 0],
];

export default function ChordDiagramDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Cross-region replication</CardTitle>
        <CardDescription>Daily gigabytes synced between clusters</CardDescription>
        <CardAction>
          <Badge tone="outline">GB / day</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ChordDiagram
          groups={groups}
          matrix={matrix}
          format={(v) => `${Math.round(v)} GB`}
          height={196}
          label="Cross-region replication flow"
        />
      </CardContent>
    </Card>
  );
}
