"use client";
import { EffortSlider } from "@/components/ai/effort-slider";
export default function EffortSliderDemo() {
  return (
    <EffortSlider
      defaultValue={1}
      levels={[
        { label: "Low", description: "Quick answers for routine questions." },
        { label: "Medium", description: "Check the calculations before writing the report." },
        { label: "High", description: "Allow extra time to verify difficult work." },
      ]}
    />
  );
}
