"use client";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { RunControls } from "@/components/ai/run-controls";
export default function RunControlsDemo() {
  const [paused, set] = useState(false),
    [ended, end] = useState(false);
  return ended ? (
    <p role="status">Run stopped</p>
  ) : (
    <Card className="w-full max-w-sm gap-4 p-(--pad) text-sm">
      <div>
        <p className="font-medium">Payment tests</p>
        <p className="mt-1 text-[13px] text-muted-foreground">{paused ? "Paused after 18 of 24 tests" : "Checking refunds and retries"}</p>
      </div>
      <RunControls
        className="justify-between"
        elapsed="02:14"
        paused={paused}
        onPause={() => set(true)}
        onResume={() => set(false)}
        onStop={() => end(true)}
      />
    </Card>
  );
}
