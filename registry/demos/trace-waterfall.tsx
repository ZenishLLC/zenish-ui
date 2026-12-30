"use client";
import { TraceWaterfall } from "@/components/ai/trace-waterfall";
export default function TraceWaterfallDemo() {
  return (
    <TraceWaterfall
      spans={[
        { id: "a", label: "Request", start: 0, duration: 800 },
        { id: "b", label: "Retrieve", start: 40, duration: 290 },
        { id: "c", label: "Generate", start: 330, duration: 410 },
        { id: "d", label: "Save", start: 700, duration: 100 },
      ]}
    />
  );
}
