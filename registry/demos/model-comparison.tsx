"use client";
import { ModelComparison } from "@/components/ai/model-comparison";
export default function ModelComparisonDemo() {
  return (
    <ModelComparison
      results={[
        { name: "Fast", response: "Retry failed reads up to three times.", latency: "0.4 s", cost: "$0.002" },
        {
          name: "Large",
          response: "Wait longer after each retry. Stop after three attempts.",
          latency: "1.2 s",
          cost: "$0.008",
        },
      ]}
    />
  );
}
