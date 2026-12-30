"use client";
import { AgentRoster } from "@/components/ai/agent-roster";
export default function AgentRosterDemo() {
  return (
    <AgentRoster
      defaultValue="Scout"
      agents={[
        { name: "Scout", task: "Reading notes", state: "working" },
        { name: "Editor", task: "Draft ready", state: "done" },
        { name: "Atlas", task: "Needs access", state: "blocked" },
      ]}
    />
  );
}
