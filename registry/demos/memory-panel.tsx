"use client";
import { MemoryPanel } from "@/components/ai/memory-panel";
export default function MemoryPanelDemo() {
  return (
    <MemoryPanel
      defaultValue={[
        "Use metric units for distances.",
        "Keep release notes under 200 words.",
        "Show examples in TypeScript.",
      ]}
    />
  );
}
