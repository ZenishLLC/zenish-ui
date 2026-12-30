"use client";
import { AgentProgress } from "@/components/ai/agent-progress";
export default function AgentProgressDemo() {
  return (
    <AgentProgress
      stages={["Read source", "Reproduce error", "Patch client", "Running tests", "Write summary"]}
      completed={3}
      elapsed="1m 08s"
    />
  );
}
