"use client";
import { AgentCard } from "@/components/ai/agent-card";
export default function AgentCardDemo() {
  return (
    <AgentCard
      name="Scout"
      task="Checking the release notes against merged changes."
      state="working"
      metrics={[
        { label: "Elapsed", value: "4m 18s" },
        { label: "Files read", value: "32" },
        { label: "Cost", value: "$0.14" },
      ]}
    />
  );
}
