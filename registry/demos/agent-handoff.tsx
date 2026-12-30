"use client";
import { AgentHandoff } from "@/components/ai/agent-handoff";
export default function AgentHandoffDemo() {
  return (
    <AgentHandoff
      from="Scout"
      to="Editor"
      summary="Scout checked 12 sources. Editor has the outline and will draft the release notes."
    />
  );
}
