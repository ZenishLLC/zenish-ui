"use client";
import { useState } from "react";
import { RunControls } from "@/components/ai/run-controls";
export default function RunControlsDemo() {
  const [paused, set] = useState(false),
    [ended, end] = useState(false);
  return ended ? (
    <p role="status">Run stopped</p>
  ) : (
    <RunControls
      elapsed="02:14"
      paused={paused}
      onPause={() => set(true)}
      onResume={() => set(false)}
      onStop={() => end(true)}
    />
  );
}
