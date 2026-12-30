"use client";

import { ScatterChart, type ScatterPoint } from "@/components/charts/scatter-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data: ScatterPoint[] = [
  { id: "auth", label: "Coteau", x: 18, y: 4.1, size: 420, series: "core" },
  { id: "billing", label: "Old Vines", x: 34, y: 4.5, size: 680, series: "core" },
  { id: "search", label: "Reserve", x: 62, y: 4.7, size: 940, series: "core" },
  { id: "export", label: "Grand Cuvée", x: 88, y: 4.8, size: 310, series: "batch" },
  { id: "ingest", label: "Brut", x: 48, y: 4.4, size: 1120, series: "batch" },
  { id: "notify", label: "Riesling", x: 25, y: 3.9, size: 280, series: "edge" },
  { id: "cdn", label: "House white", x: 12, y: 3.4, size: 860, series: "edge" },
  { id: "hooks", label: "Rosé Brut", x: 71, y: 4.2, size: 520, series: "batch" },
];

const series = [
  { key: "core", label: "Red" },
  { key: "edge", label: "White" },
  { key: "batch", label: "Sparkling" },
];

export default function ScatterChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Price and rating</CardTitle>
        <CardDescription>Larger dots sold more bottles</CardDescription>
      </CardHeader>
      <CardContent>
        <ScatterChart
          data={data}
          series={series}
          xLabel="Price"
          yLabel="Rating"
          sizeLabel="Bottles"
          xFormat={(v) => `$${Math.round(v)}`}
          yFormat={(v) => v.toFixed(1)}
          sizeFormat={(v) => `${Math.round(v)}`}
          height={204}
          label="Wine price against rating"
        />
      </CardContent>
    </Card>
  );
}
