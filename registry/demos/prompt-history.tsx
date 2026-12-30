"use client";
import { useState } from "react";
import { PromptHistory } from "@/components/ai/prompt-history";
export default function PromptHistoryDemo() {
  const [current, set] = useState("v3");
  return (
    <PromptHistory
      current={current}
      onRestore={set}
      versions={[
        { id: "v3", text: "List the three biggest risks. Cite a file and line for each.", date: "Today" },
        { id: "v2", text: "List risks with file references.", date: "Yesterday" },
        { id: "v1", text: "Review this patch.", date: "May 2" },
      ]}
    />
  );
}
