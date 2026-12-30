"use client";
import { useState } from "react";
import { MergeQueue } from "@/components/ai/merge-queue";
export default function MergeQueueDemo() {
  const [items, set] = useState(["fix/retry", "docs/client", "tests/cache"]);
  return (
    <MergeQueue
      items={items.map((branch) => ({ branch, state: branch === "tests/cache" ? "checking" : "ready" }))}
      onMerge={(branch) => set(items.filter((b) => b !== branch))}
    />
  );
}
