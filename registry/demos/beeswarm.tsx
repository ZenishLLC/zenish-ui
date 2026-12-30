"use client";

import { Beeswarm, type BeeswarmPoint } from "@/components/charts/beeswarm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createSeededRandom } from "@/lib/chart-utils";

const rng = createSeededRandom(19);
const tiers = ["Bike", "Scooter", "Van"] as const;
const data: BeeswarmPoint[] = Array.from({ length: 34 }, (_, i) => {
  const tier = tiers[i % tiers.length]!;
  const center = tier === "Bike" ? 36 : tier === "Scooter" ? 64 : 88;
  const spread = (rng() + rng() - 1) * 28;
  const value = Math.max(12, Math.min(138, Math.round(center + spread)));
  return { id: `svc-${i}`, label: `${tier.toLowerCase()}-${i + 1}`, value, group: tier };
});

const groups = [
  { key: "Bike", label: "Bike" },
  { key: "Scooter", label: "Scooter" },
  { key: "Van", label: "Van" },
];

export default function BeeswarmDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Delivery time</CardTitle>
        <CardDescription>Minutes from kitchen to door</CardDescription>
      </CardHeader>
      <CardContent>
        <Beeswarm
          data={data}
          groups={groups}
          format={(v) => `${Math.round(v)} min`}
          height={176}
          label="Delivery time by vehicle"
        />
      </CardContent>
    </Card>
  );
}
