"use client";

import { Sparkline } from "@/components/charts/sparkline";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

const rows = [
  { name: "Orders", value: "142", variant: "line" as const, data: [92, 98, 104, 101, 118, 126, 131, 129, 137, 142] },
  { name: "Average basket", value: "$38.20", variant: "area" as const, data: [31, 33, 32, 34, 33, 35, 36, 35, 37, 38.2] },
  { name: "Items returned", value: "6", variant: "bar" as const, data: [4, 5, 9, 7, 6, 6, 10, 8, 5, 6] },
];

export default function SparklineDemo() {
  return (
    <Card className="w-full max-w-[400px]">
      <CardHeader>
        <CardTitle>Shop today</CardTitle>
      </CardHeader>
      <ul className="divide-y divide-border border-t border-border">
        {rows.map((row) => (
          <li key={row.name} className="grid grid-cols-[1fr_120px_4rem] items-center gap-4 px-(--pad) py-3 text-[13px]">
            <span className="truncate">{row.name}</span>
            <Sparkline data={row.data} variant={row.variant} height={28} label={row.name} />
            <span className="text-end font-medium tabular-nums">{row.value}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
