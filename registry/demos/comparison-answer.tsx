"use client";
import { ComparisonAnswer } from "@/components/ai/comparison-answer";
export default function ComparisonAnswerDemo() {
  return (
    <ComparisonAnswer
      options={["Ridge 18", "Valley 22"]}
      rows={[
        { label: "Capacity", values: ["18 L", "22 L"] },
        { label: "Weight", values: ["420 g", "640 g"] },
        { label: "Laptop", values: ["No sleeve", "Up to 15 in"] },
        { label: "Price", values: ["$68", "$89"] },
      ]}
      recommendation="Choose the Valley 22 for commuting. Its padded sleeve protects your laptop."
    />
  );
}
