"use client";

import { BarList } from "@/components/charts/bar-list";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { key: "docs", label: "/docs/getting-started", value: 14820 },
  { key: "pricing", label: "/pricing", value: 9410 },
  { key: "charts", label: "/components/charts", value: 7650 },
  { key: "changelog", label: "/changelog", value: 4920 },
  { key: "cli", label: "/docs/cli", value: 3180 },
];

export default function BarListDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Top documentation pages</CardTitle>
        <CardDescription>Unique readers over the past 7 days</CardDescription>
        <CardAction>
          <Badge tone="outline">40K views</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <BarList data={data} showShare height={196} label="Top documentation pages" />
      </CardContent>
    </Card>
  );
}
