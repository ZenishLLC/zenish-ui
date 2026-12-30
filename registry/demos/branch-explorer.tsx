"use client";
import { BranchExplorer } from "@/components/ai/branch-explorer";
export default function BranchExplorerDemo() {
  return (
    <BranchExplorer
      branches={[
        { name: "fix/retry", summary: "Bound the retry loop", ahead: 3, behind: 0 },
        { name: "fix/cache", summary: "Cache successful reads", ahead: 2, behind: 1 },
        { name: "main", summary: "Update client guide", ahead: 0, behind: 0 },
      ]}
    />
  );
}
