"use client";

import { CohortChart } from "@/components/charts/cohort-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { cohort: "Jan 1", size: 420, retention: [100, 74, 61, 53, 48, 45] },
  { cohort: "Jan 8", size: 485, retention: [100, 78, 65, 58, 52] },
  { cohort: "Jan 15", size: 510, retention: [100, 81, 69, 62] },
  { cohort: "Jan 22", size: 560, retention: [100, 84, 72] },
  { cohort: "Jan 29", size: 615, retention: [100, 86] },
];

export default function CohortChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Weekly workspace retention</CardTitle>
        <CardDescription>Percentage of active teams returning each week</CardDescription>
        <CardAction>
          <Badge tone="success">+12 pts W1</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <CohortChart
          data={data}
          periodLabels={["W0", "W1", "W2", "W3", "W4", "W5"]}
          height={198}
          label="Weekly workspace retention cohort matrix"
        />
      </CardContent>
    </Card>
  );
}
