"use client";
import { AgentAvatar } from "@/components/ai/agent-avatar";
export default function AgentAvatarDemo() {
  return (
    <div className="flex gap-6">
      {(["idle", "working", "sleeping"] as const).map((state, i) => (
        <div key={state} className="grid justify-items-center gap-2 text-xs capitalize">
          <AgentAvatar name={["Scout", "Editor", "Atlas"][i]!} state={state} className="size-14" />
          {state}
        </div>
      ))}
    </div>
  );
}
