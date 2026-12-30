"use client";
import { EffortSlider } from "@/components/ai/effort-slider";
export default function EffortSliderDemo() {
  return (
    <EffortSlider
      defaultValue={1}
      levels={[
        { label: "Low", description: "Quick answers for routine questions." },
        { label: "Medium", description: "Spend more time on multi-step tasks." },
        { label: "High", description: "Allow extra time to verify difficult work." },
      ]}
    />
  );
}
