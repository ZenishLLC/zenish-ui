"use client";

import { SplitBar } from "@/components/charts/split-bar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { key: "compute", label: "Wages", value: 4820 },
  { key: "database", label: "Materials", value: 2640 },
  { key: "bandwidth", label: "Rent", value: 1490 },
  { key: "storage", label: "Other", value: 850 },
];

export default function SplitBarDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Studio costs</CardTitle>
        <CardDescription>March</CardDescription>
      </CardHeader>
      <CardContent>
        <SplitBar data={data} format="currency" height={172} label="Studio costs in March" />
      </CardContent>
    </Card>
  );
}
