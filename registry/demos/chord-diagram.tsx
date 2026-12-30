"use client";

import { ChordDiagram } from "@/components/charts/chord-diagram";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const groups = [
  { id: "us-east", label: "Harbor" },
  { id: "eu-west", label: "Old Town" },
  { id: "ap-south", label: "Hillside" },
  { id: "us-west", label: "Airport" },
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
        <CardTitle>Trips between districts</CardTitle>
        <CardDescription>Rides a day, in hundreds</CardDescription>
      </CardHeader>
      <CardContent>
        <ChordDiagram
          groups={groups}
          matrix={matrix}
          format={(v) => `${Math.round(v)}`}
          height={184}
          label="Trips between districts"
        />
      </CardContent>
    </Card>
  );
}
