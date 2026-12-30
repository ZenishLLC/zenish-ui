"use client";

import { useState } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

const weeks = {
  week: [18, 24, 21, 32, 28, 14, 11],
  month: [96, 118, 104, 131, 142, 88, 71],
};
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** A small panel that touches every token the picker changes. */
export function LookSample() {
  const [range, setRange] = useState<"week" | "month">("week");
  const [limit, setLimit] = useState(60);
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Bookings</CardTitle>
        <CardAction>
          <SegmentedControl size="sm" aria-label="Range" value={range} onValueChange={setRange} options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }]} />
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-5">
        <BarChart data={days.map((day, i) => ({ day, bookings: weeks[range][i]! }))} index="day" series={[{ key: "bookings", label: "Bookings" }]} height={150} showLegend={false} label="Bookings by day" />
        <div className="grid gap-2">
          <span className="flex justify-between text-[13px]">
            <span className="font-medium">Daily limit</span> <span className="text-muted-foreground tabular-nums">{limit}</span>
          </span>
          <Slider aria-label="Daily limit" value={limit} onValueChange={setLimit} min={10} max={100} />
        </div>
        <label className="flex items-center justify-between gap-3 text-[13px]">
          <span className="flex items-center gap-2 font-medium">Take bookings online <Badge tone="brand" size="sm">New</Badge></span>
          <Switch defaultChecked />
        </label>
        <div className="flex justify-end gap-2">
          <Button variant="outline">Cancel</Button>
          <Button variant="brand">Save changes</Button>
        </div>
      </CardContent>
    </Card>
  );
}
