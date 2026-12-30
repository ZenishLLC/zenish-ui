"use client";

import { FunnelChart } from "@/components/charts/funnel-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { id: "visited", label: "Visited", value: 18400 },
  { id: "signup", label: "Signed up", value: 6820 },
  { id: "activated", label: "Activated", value: 3410 },
  { id: "invited", label: "Team setup", value: 1640 },
  { id: "converted", label: "Converted", value: 920 },
];

export default function FunnelChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Self-serve conversion</CardTitle>
        <CardDescription>Last 30 days from landing to paid workspace</CardDescription>
        <CardAction>
          <Badge tone="brand">5.0% overall</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <FunnelChart data={data} height={212} label="Self-serve signup funnel" />
      </CardContent>
    </Card>
  );
}
