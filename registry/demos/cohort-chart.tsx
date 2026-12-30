"use client";

import { CohortChart } from "@/components/charts/cohort-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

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
        <CardTitle>Members who come back</CardTitle>
        <CardDescription>Share still active, by week joined</CardDescription>
      </CardHeader>
      <CardContent>
        <CohortChart
          data={data}
          periodLabels={["Joined", "Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5"]}
          height={198}
          label="Members still active by week joined"
        />
      </CardContent>
    </Card>
  );
}
