"use client";

import { Slider } from "@/components/ui/slider";

export default function SliderDemo() {
  return (
    <div className="flex w-full max-w-72 flex-col gap-8">
      <Slider label="Opacity" defaultValue={72} formatValue={(value) => `${value}%`} />
      <Slider label="Price" defaultValue={[120, 340]} min={0} max={500} step={10} minStepsBetweenValues={2} formatValue={(value) => `$${value}`} marks={["$0", "$250", "$500"]} />
    </div>
  );
}
