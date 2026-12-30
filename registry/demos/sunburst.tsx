"use client";

import { Sunburst } from "@/components/charts/sunburst";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  {
    id: "app",
    label: "Photos",
    children: [
      { id: "ui", label: "This year", value: 142 },
      { id: "routes", label: "Last year", value: 88 },
      { id: "state", label: "Older", value: 54 },
    ],
  },
  {
    id: "vendor",
    label: "Video",
    children: [
      { id: "motion", label: "Trips", value: 96 },
      { id: "charts", label: "Family", value: 48 },
    ],
  },
  {
    id: "assets",
    label: "Documents",
    children: [
      { id: "fonts", label: "Work", value: 64 },
      { id: "icons", label: "Home", value: 32 },
    ],
  },
];

export default function SunburstDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Storage</CardTitle>
      </CardHeader>
      <CardContent>
        <Sunburst
          data={data}
          format={(v) => `${Math.round(v)} GB`}
          centerLabel="used"
          height={184}
          label="Storage by kind of file"
        />
      </CardContent>
    </Card>
  );
}
