"use client";
import { AgentTree } from "@/components/ai/agent-tree";
export default function AgentTreeDemo() {
  return (
    <AgentTree
      nodes={[
        {
          name: "Lead",
          state: "working",
          children: [
            {
              name: "Research",
              state: "working",
              children: [
                { name: "Scout", state: "done" },
                { name: "Atlas", state: "working" },
              ],
            },
            { name: "Editor", state: "idle" },
          ],
        },
      ]}
    />
  );
}
