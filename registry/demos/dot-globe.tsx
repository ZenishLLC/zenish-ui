"use client";

import { DotGlobe } from "@/components/charts/dot-globe";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const markers = [
  { id: "nyc", label: "New York", lon: -74.0, lat: 40.7, value: 48200 },
  { id: "lon", label: "London", lon: -0.1, lat: 51.5, value: 39100 },
  { id: "fra", label: "Frankfurt", lon: 8.6, lat: 50.1, value: 34800 },
  { id: "sao", label: "São Paulo", lon: -46.6, lat: -23.5, value: 18400 },
  { id: "sin", label: "Singapore", lon: 103.8, lat: 1.3, value: 29600 },
  { id: "sfo", label: "San Francisco", lon: -122.4, lat: 37.8, value: 41200 },
];

const arcs = [
  { from: "nyc", to: "lon" },
  { from: "lon", to: "fra" },
  { from: "nyc", to: "sao" },
  { from: "sfo", to: "nyc" },
];

export default function DotGlobeDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Where orders ship</CardTitle>
        <CardDescription>Drag to turn the globe</CardDescription>
      </CardHeader>
      <CardContent>
        <DotGlobe
          markers={markers}
          arcs={arcs}
          initialLon={-30}
          initialLat={18}
          height={212}
          label="Cities where orders ship"
        />
      </CardContent>
    </Card>
  );
}
