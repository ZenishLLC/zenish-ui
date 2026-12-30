"use client";

import { CandlestickChart, type CandlePoint } from "@/components/charts/candlestick-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const data: CandlePoint[] = [
  { period: "09:30", open: 142.4, high: 144.2, low: 141.6, close: 143.8 },
  { period: "10:00", open: 143.8, high: 145.1, low: 143.1, close: 144.7 },
  { period: "10:30", open: 144.7, high: 145.4, low: 142.9, close: 143.4 },
  { period: "11:00", open: 143.4, high: 144.6, low: 142.5, close: 144.1 },
  { period: "11:30", open: 144.1, high: 146.3, low: 143.9, close: 145.9 },
  { period: "12:00", open: 145.9, high: 146.8, low: 144.8, close: 145.1 },
  { period: "12:30", open: 145.1, high: 145.7, low: 143.8, close: 144.3 },
  { period: "13:00", open: 144.3, high: 146.4, low: 144.0, close: 146.1 },
  { period: "13:30", open: 146.1, high: 147.9, low: 145.8, close: 147.4 },
  { period: "14:00", open: 147.4, high: 148.6, low: 146.9, close: 148.2 },
];

export default function CandlestickChartDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>ACME · Intraday 30m</CardTitle>
        <CardDescription>Open, high, low and close session candles</CardDescription>
        <CardAction>
          <Badge tone="success">+4.07%</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <CandlestickChart
          data={data}
          format={(v) => `$${v.toFixed(1)}`}
          height={208}
          label="ACME intraday candlestick chart"
        />
      </CardContent>
    </Card>
  );
}
