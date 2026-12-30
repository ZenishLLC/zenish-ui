"use client";

import { Treemap } from "@/components/charts/treemap";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { id: "rent", label: "Rent", value: 1450, group: "Home" },
  { id: "energy", label: "Energy", value: 310, group: "Home" },
  { id: "care", label: "Childcare", value: 980, group: "Family" },
  { id: "school", label: "School", value: 260, group: "Family" },
  { id: "food", label: "Groceries", value: 720, group: "Food" },
  { id: "out", label: "Eating out", value: 280, group: "Food" },
  { id: "car", label: "Car", value: 420, group: "Travel" },
];

export default function TreemapDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Household budget</CardTitle>
        <CardDescription>April</CardDescription>
      </CardHeader>
      <CardContent>
        <Treemap data={data} format="currency" height={214} label="Household budget for April" />
      </CardContent>
    </Card>
  );
}
