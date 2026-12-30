"use client";
import { ReasoningSteps } from "@/components/ai/reasoning-steps";
export default function ReasoningStepsDemo() {
  return (
    <ReasoningSteps
      steps={[
        { label: "Compared load times", detail: "Both requests reached the same region." },
        { label: "Found the slowest step", detail: "The second trace spent 420 ms resizing images." },
        { label: "Checking the cache", active: true, detail: "Looking for a missing cache header." },
      ]}
    />
  );
}
