"use client";

import { RangeHistogram } from "@/components/ui/range-histogram";

const counts = [4, 9, 17, 26, 38, 52, 61, 57, 44, 35, 29, 22, 16, 11, 9, 6, 5, 3, 2, 2];

export default function RangeHistogramDemo() {
  return (
    <div className="w-full max-w-76">
      <p className="mb-3 font-medium">Price per night</p>
      <RangeHistogram label="Price per night" counts={counts} min={40} max={440} step={10} defaultValue={[100, 260]} formatValue={(value) => `$${value}`} noun="cabins" />
    </div>
  );
}
