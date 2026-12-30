"use client";

import { UptimeBars, type UptimeDay } from "@/components/charts/uptime-bars";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const data: UptimeDay[] = Array.from({ length: 45 }, (_, i) => {
  const day = i + 1;
  if (day === 14) return { date: `${45 - i} days ago`, status: "degraded", uptime: 98.4, note: "Slow pages for 18 minutes." };
  if (day === 29) return { date: `${45 - i} days ago`, status: "outage", uptime: 95.1, note: "Down for 42 minutes." };
  if (day === 37) return { date: `${45 - i} days ago`, status: "degraded", uptime: 99.1, note: "Confirmation emails arrived late." };
  return { date: `${45 - i} days ago`, status: "operational", uptime: 100 };
});

export default function UptimeBarsDemo() {
  return (
    <Card className="w-full max-w-[448px]">
      <CardHeader>
        <CardTitle>Booking site</CardTitle>
      </CardHeader>
      <CardContent>
        <UptimeBars data={data} startLabel="45 days ago" endLabel="Today" height={96} label="Booking site uptime" />
      </CardContent>
    </Card>
  );
}
