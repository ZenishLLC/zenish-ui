"use client";
import { AgentAvatar } from "@/components/ai/agent-avatar";
export default function AgentAvatarDemo() {
  return (
    <div className="flex gap-10">
      {(["idle", "working", "sleeping"] as const).map((state, i) => (
        <div key={state} className="grid justify-items-center gap-2 text-[13px] capitalize">
          <AgentAvatar name={["Scout", "Editor", "Atlas"][i]!} state={state} className="size-12" />
          {state}
        </div>
      ))}
    </div>
  );
}
