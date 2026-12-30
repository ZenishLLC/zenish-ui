"use client";

import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";

const weekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

export default function CalendarDemo() {
  return (
    <Card className="p-4">
      <Calendar mode="range" defaultValue={{ from: new Date(2027, 1, 9), to: new Date(2027, 1, 18) }} isDateDisabled={weekend} />
    </Card>
  );
}
