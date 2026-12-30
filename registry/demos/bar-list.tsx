"use client";

import { BarList } from "@/components/charts/bar-list";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { key: "docs", label: "The Salt Road", value: 148 },
  { key: "pricing", label: "Winter Kitchens", value: 94 },
  { key: "charts", label: "A Field Guide to Fog", value: 77 },
  { key: "changelog", label: "Nine Bridges", value: 49 },
  { key: "cli", label: "Slow Boats", value: 32 },
];

export default function BarListDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Most borrowed</CardTitle>
        <CardDescription>Loans this month</CardDescription>
      </CardHeader>
      <CardContent>
        <BarList data={data} showShare height={196} label="Most borrowed books" />
      </CardContent>
    </Card>
  );
}
