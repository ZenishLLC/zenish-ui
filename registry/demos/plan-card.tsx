"use client";
import { useState } from "react";
import { AgentProgress } from "@/components/ai/agent-progress";
import { PlanCard } from "@/components/ai/plan-card";
export default function PlanCardDemo() {
  const [short, set] = useState(false),
    [started, start] = useState(false);
  const steps = [
    "Measure the current load time",
    "Resize covers at upload",
    "Compare load times",
    ...(short ? [] : ["Document the change"]),
  ];
  return started ? (
    <AgentProgress stages={steps} completed={1} />
  ) : (
    <PlanCard goal="Speed up the gallery" steps={steps} onStart={() => start(true)} onRevise={() => set(!short)} />
  );
}
