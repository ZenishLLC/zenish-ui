"use client";

import { Beeswarm, type BeeswarmPoint } from "@/components/charts/beeswarm";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createSeededRandom } from "@/lib/chart-utils";

const rng = createSeededRandom(19);
const tiers = ["Edge", "Core", "Worker"] as const;
const data: BeeswarmPoint[] = Array.from({ length: 34 }, (_, i) => {
  const tier = tiers[i % tiers.length]!;
  const center = tier === "Edge" ? 36 : tier === "Core" ? 64 : 88;
  const spread = (rng() + rng() - 1) * 28;
  const value = Math.max(12, Math.min(138, Math.round(center + spread)));
  return { id: `svc-${i}`, label: `${tier.toLowerCase()}-${i + 1}`, value, group: tier };
});

const groups = [
  { key: "Edge", label: "Edge" },
  { key: "Core", label: "Core" },
  { key: "Worker", label: "Worker" },
];

export default function BeeswarmDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Cold start spread</CardTitle>
        <CardDescription>Individual function boot times in milliseconds</CardDescription>
        <CardAction>
          <Badge tone="outline">34 services</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Beeswarm
          data={data}
          groups={groups}
          format={(v) => `${Math.round(v)} ms`}
          height={176}
          label="Function cold start distribution"
        />
      </CardContent>
    </Card>
  );
}
