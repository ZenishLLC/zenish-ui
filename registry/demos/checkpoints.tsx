"use client";
import { useState } from "react";
import { Checkpoints } from "@/components/ai/checkpoints";
export default function CheckpointsDemo() {
  const [id, set] = useState("a");
  return (
    <Checkpoints
      items={[
        { id: "a", label: "After tests", time: "Just now" },
        { id: "b", label: "Before refactor", time: "8 minutes ago" },
        { id: "c", label: "Initial import", time: "24 minutes ago" },
      ]}
      current={id}
      onRestore={set}
    />
  );
}
