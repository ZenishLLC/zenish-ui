"use client";

import { VolumeProfile } from "@/components/charts/volume-profile";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
  { price: 148, buy: 1200, sell: 1800 },
  { price: 147, buy: 2400, sell: 2100 },
  { price: 146, buy: 4200, sell: 3100 },
  { price: 145, buy: 6800, sell: 4900 },
  { price: 144, buy: 5400, sell: 4200 },
  { price: 143, buy: 3100, sell: 2900 },
  { price: 142, buy: 1900, sell: 2400 },
  { price: 141, buy: 1100, sell: 1500 },
];

export default function VolumeProfileDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Where shares changed hands</CardTitle>
        <CardDescription>Volume at each price today</CardDescription>
      </CardHeader>
      <CardContent>
        <VolumeProfile
          data={data}
          priceFormat={(v) => `$${Math.round(v)}`}
          height={196}
          label="Volume traded at each price"
        />
      </CardContent>
    </Card>
  );
}
