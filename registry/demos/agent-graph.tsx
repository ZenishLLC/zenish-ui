"use client";
import { AgentGraph } from "@/components/ai/agent-graph";
export default function AgentGraphDemo() {
  return (
    <AgentGraph
      nodes={[
        { name: "Lead", x: 50, y: 0 },
        { name: "Scout", x: 0, y: 50 },
        { name: "Atlas", x: 100, y: 50 },
        { name: "Editor", x: 50, y: 100 },
      ]}
      edges={[
        ["Lead", "Scout"],
        ["Lead", "Atlas"],
        ["Scout", "Editor"],
        ["Atlas", "Editor"],
      ]}
    />
  );
}
