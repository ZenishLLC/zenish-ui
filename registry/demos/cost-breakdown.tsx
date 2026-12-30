"use client";
import { CostBreakdown } from "@/components/ai/cost-breakdown";
export default function CostBreakdownDemo() {
  return (
    <CostBreakdown
      items={[
        { label: "Generation", amount: 1.42 },
        { label: "Input", amount: 0.52 },
        { label: "Search", amount: 0.24 },
        { label: "Cache", amount: 0.06 },
      ]}
    />
  );
}
