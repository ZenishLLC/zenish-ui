"use client";

import { RidgelineChart } from "@/components/charts/ridgeline-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const xLabels = ["6 am", "8 am", "10 am", "12 pm", "2 pm", "4 pm", "6 pm", "8 pm", "10 pm"];
const data = [
  { id: "us", label: "Station", values: [6, 4, 8, 28, 56, 64, 48, 24, 10] },
  { id: "eu", label: "Harbor", values: [12, 22, 46, 62, 54, 34, 18, 10, 8] },
  { id: "ap", label: "Bakery", values: [42, 58, 52, 30, 16, 12, 18, 26, 36] },
  { id: "sa", label: "Museum", values: [5, 4, 7, 22, 40, 46, 38, 19, 8] },
];

export default function RidgelineChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>When each café is busy</CardTitle>
      </CardHeader>
      <CardContent>
        <RidgelineChart
          data={data}
          xLabels={xLabels}
          format={(v) => `${Math.round(v)}`}
          height={208}
          label="Customers through the day by café"
        />
      </CardContent>
    </Card>
  );
}
