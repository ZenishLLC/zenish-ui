"use client";
import { ReasoningSteps } from "@/components/ai/reasoning-steps";
export default function ReasoningStepsDemo() {
  return (
    <ReasoningSteps
      steps={[
        { label: "Compared the two traces", detail: "Both requests reached the same region." },
        { label: "Isolated the slow step", detail: "The second trace spent 420 ms resizing images." },
        { label: "Checking the cache policy", active: true, detail: "Looking for a missing cache header." },
      ]}
    />
  );
}
