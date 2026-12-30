"use client";
import { AgentStatus } from "@/components/ai/agent-status";
export default function AgentStatusDemo() {
  return (
    <div className="flex max-w-64 flex-wrap justify-center gap-2">
      {(["idle", "working", "blocked", "failed", "done", "sleeping"] as const).map((state) => (
        <AgentStatus key={state} state={state} />
      ))}
    </div>
  );
}
