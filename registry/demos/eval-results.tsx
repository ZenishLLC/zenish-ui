"use client";
import { EvalResults } from "@/components/ai/eval-results";
export default function EvalResultsDemo() {
  return (
    <EvalResults
      cases={[
        { label: "Grounding", score: 96, threshold: 90 },
        { label: "Tool selection", score: 84, threshold: 85 },
        { label: "Formatting", score: 100, threshold: 98 },
      ]}
    />
  );
}
