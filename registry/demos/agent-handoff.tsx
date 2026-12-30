"use client";
import { AgentHandoff } from "@/components/ai/agent-handoff";
export default function AgentHandoffDemo() {
  return (
    <AgentHandoff
      from="Scout"
      to="Editor"
      summary="12 verified sources and a draft outline are ready for the release note."
    />
  );
}
