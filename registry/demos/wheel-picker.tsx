"use client";

import { Card } from "@/components/ui/card";
import { WheelPicker } from "@/components/ui/wheel-picker";

const range = (count: number, from = 0, step = 1) => Array.from({ length: count }, (_, i) => String(from + i * step).padStart(2, "0")).map((value) => ({ value, label: value }));

export default function WheelPickerDemo() {
  return (
    <Card className="flex-row items-center gap-1 px-4 py-2">
      <WheelPicker aria-label="Hour" options={range(12, 1)} defaultValue="07" />
      <span className="text-lg font-medium" aria-hidden>:</span>
      <WheelPicker aria-label="Minute" options={range(12, 0, 5)} defaultValue="30" />
      <WheelPicker aria-label="AM or PM" options={[{ value: "am", label: "AM" }, { value: "pm", label: "PM" }]} />
    </Card>
  );
}
