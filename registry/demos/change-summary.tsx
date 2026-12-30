"use client";
import { useState } from "react";
import { ChangeSummary } from "@/components/ai/change-summary";
export default function ChangeSummaryDemo() {
  const [path, set] = useState("");
  return (
    <div className="w-full max-w-md">
      <ChangeSummary
        files={[
          { path: "src/retry.ts", added: 18, removed: 4 },
          { path: "src/client.ts", added: 6, removed: 8 },
          { path: "tests/retry.ts", added: 32, removed: 0 },
        ]}
        onSelect={set}
      />
      {path && <p className="mt-2 text-xs">Selected {path}</p>}
    </div>
  );
}
