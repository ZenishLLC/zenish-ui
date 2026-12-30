"use client";
import { AgentSwimlanes } from "@/components/ai/agent-swimlanes";
export default function AgentSwimlanesDemo() {
  return (
    <AgentSwimlanes
      unit="s"
      defaultValue="c"
      spans={[
        { id: "a", agent: "Scout", label: "Read notes", start: 0, duration: 32 },
        { id: "b", agent: "Atlas", label: "Check facts", start: 10, duration: 42 },
        { id: "c", agent: "Editor", label: "Draft", start: 32, duration: 28 },
        { id: "d", agent: "Scout", label: "Review", start: 40, duration: 20 },
      ]}
    />
  );
}
