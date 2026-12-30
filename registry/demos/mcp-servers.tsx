"use client";
import { useState } from "react";
import { McpServers } from "@/components/ai/mcp-servers";
export default function McpServersDemo() {
  const [enabled, set] = useState(["Files", "Calendar"]);
  return (
    <McpServers
      servers={["Files", "Calendar", "Issues"].map((name, i) => ({
        name,
        tools: i + 3,
        connected: enabled.includes(name),
      }))}
      onToggle={(name, v) => set(v ? [...enabled, name] : enabled.filter((n) => n !== name))}
    />
  );
}
