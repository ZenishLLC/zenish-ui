"use client";

import { OrderBook } from "@/components/charts/order-book";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const bids = [
  { price: 99.9, size: 120 },
  { price: 99.8, size: 240 },
  { price: 99.7, size: 310 },
  { price: 99.6, size: 280 },
  { price: 99.5, size: 420 },
  { price: 99.4, size: 360 },
  { price: 99.3, size: 510 },
];

const asks = [
  { price: 100.0, size: 140 },
  { price: 100.1, size: 210 },
  { price: 100.2, size: 290 },
  { price: 100.3, size: 350 },
  { price: 100.4, size: 390 },
  { price: 100.5, size: 470 },
  { price: 100.6, size: 520 },
];

export default function OrderBookDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Order book depth</CardTitle>
        <CardDescription>Cumulative resting liquidity around mid price</CardDescription>
        <CardAction>
          <Badge tone="outline">Mid $99.95</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <OrderBook
          bids={bids}
          asks={asks}
          priceFormat={(v) => `$${v.toFixed(1)}`}
          height={196}
          label="Order book depth chart"
        />
      </CardContent>
    </Card>
  );
}
