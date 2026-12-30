"use client";

import { ActivityRings } from "@/components/charts/activity-rings";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { key: "deploys", label: "Deploys", value: 18, goal: 20, unit: "ships" },
  { key: "reviews", label: "Reviews", value: 34, goal: 30, unit: "PRs" },
  { key: "tests", label: "Coverage", value: 86, goal: 100, unit: "%" },
];

export default function ActivityRingsDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Weekly engineering cadence</CardTitle>
        <CardDescription>Progress toward sprint delivery targets</CardDescription>
        <CardAction>
          <Badge tone="brand">Week 42</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ActivityRings data={data} height={184} label="Weekly engineering cadence rings" />
      </CardContent>
    </Card>
  );
}
