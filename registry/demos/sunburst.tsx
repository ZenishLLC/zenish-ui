"use client";

import { Sunburst } from "@/components/charts/sunburst";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  {
    id: "app",
    label: "App",
    children: [
      { id: "ui", label: "Components", value: 142 },
      { id: "routes", label: "Routes", value: 88 },
      { id: "state", label: "State", value: 54 },
    ],
  },
  {
    id: "vendor",
    label: "Vendor",
    children: [
      { id: "motion", label: "Motion", value: 96 },
      { id: "charts", label: "Scales", value: 48 },
    ],
  },
  {
    id: "assets",
    label: "Assets",
    children: [
      { id: "fonts", label: "Fonts", value: 64 },
      { id: "icons", label: "Icons", value: 32 },
    ],
  },
];

export default function SunburstDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Bundle composition</CardTitle>
        <CardDescription>Gzipped kilobytes by module hierarchy</CardDescription>
        <CardAction>
          <Badge tone="outline">524 KB</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Sunburst
          data={data}
          format={(v) => `${Math.round(v)} KB`}
          centerLabel="Total size"
          height={200}
          label="Bundle size hierarchy"
        />
      </CardContent>
    </Card>
  );
}
