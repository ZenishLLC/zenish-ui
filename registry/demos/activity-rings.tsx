"use client";

import { ActivityRings } from "@/components/charts/activity-rings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { key: "deploys", label: "Running", value: 18, goal: 20, unit: "km" },
  { key: "reviews", label: "Reading", value: 6, goal: 5, unit: "h" },
  { key: "tests", label: "Sleep", value: 48, goal: 56, unit: "h" },
];

export default function ActivityRingsDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>This week</CardTitle>
      </CardHeader>
      <CardContent>
        <ActivityRings data={data} height={168} label="Weekly goals" />
      </CardContent>
    </Card>
  );
}
