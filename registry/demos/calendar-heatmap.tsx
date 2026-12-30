"use client";

import { CalendarHeatmap, type CalendarDay } from "@/components/charts/calendar-heatmap";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createSeededRandom } from "@/lib/chart-utils";

const rng = createSeededRandom(42);
const start = Date.UTC(2026, 0, 4);
const data: CalendarDay[] = Array.from({ length: 140 }, (_, i) => {
  const dt = new Date(start + i * 86_400_000);
  const iso = dt.toISOString().slice(0, 10);
  const dow = dt.getUTCDay();
  const weekend = dow === 0 || dow === 6;
  const r = rng();
  const value = weekend ? (r > 0.65 ? Math.floor(r * 5) : 0) : Math.floor(r * 14);
  return { date: iso, value };
});

export default function CalendarHeatmapDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Commit cadence</CardTitle>
        <CardDescription>Merged pull requests over 20 weeks</CardDescription>
        <CardAction>
          <Badge tone="success">Active</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <CalendarHeatmap
          data={data}
          unit="merges"
          height={146}
          label="Commit activity calendar heatmap"
        />
      </CardContent>
    </Card>
  );
}
