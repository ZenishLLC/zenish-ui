"use client";

import { DotMap } from "@/components/charts/dot-map";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const markers = [
  { id: "sfo", label: "San Francisco", lon: -122.4, lat: 37.8, value: 38400 },
  { id: "nyc", label: "New York", lon: -74.0, lat: 40.7, value: 51200 },
  { id: "fra", label: "Frankfurt", lon: 8.6, lat: 50.1, value: 44600 },
  { id: "sin", label: "Singapore", lon: 103.8, lat: 1.3, value: 27900 },
  { id: "tok", label: "Tokyo", lon: 139.7, lat: 35.7, value: 33500 },
  { id: "syd", label: "Sydney", lon: 151.2, lat: -33.9, value: 16800 },
];

export default function DotMapDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Active edge regions</CardTitle>
        <CardDescription>Requests per minute by point of presence</CardDescription>
        <CardAction>
          <Badge tone="success" dot>
            6 online
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <DotMap
          markers={markers}
          metricLabel="Requests / min"
          height={196}
          label="Active edge regions dot map"
        />
      </CardContent>
    </Card>
  );
}
