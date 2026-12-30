"use client";
import { RunTimeline } from "@/components/ai/run-timeline";
export default function RunTimelineDemo() {
  return (
    <RunTimeline
      events={[
        { time: "0:00", label: "Run started", detail: "Loaded 3 source files" },
        { time: "0:12", label: "Patch applied", detail: "Updated the cache policy" },
        { time: "0:31", label: "Checking changes", detail: "Running 18 tests", active: true },
      ]}
    />
  );
}
