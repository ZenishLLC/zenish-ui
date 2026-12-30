"use client";
import { Card } from "@/components/ui/card";
import { AgentStatus } from "@/components/ai/agent-status";
export default function AgentStatusDemo() {
  return (
    <Card className="w-full max-w-sm divide-y text-sm">
      {(["idle", "working", "blocked", "failed", "done", "sleeping"] as const).map((state, i) => (
        <div key={state} className="flex items-center justify-between px-(--pad) py-3">
          {["Plan next run", "Check sources", "Request access", "Export report", "Write summary", "Watch inbox"][i]}
          <AgentStatus state={state} className="w-20" />
        </div>
      ))}
    </Card>
  );
}
