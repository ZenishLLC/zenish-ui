"use client";
import { TraceWaterfall } from "@/components/ai/trace-waterfall";
export default function TraceWaterfallDemo() {
  return (
    <TraceWaterfall
      defaultValue="c"
      spans={[
        { id: "a", label: "Request", start: 0, duration: 800 },
        { id: "b", label: "Retrieve", start: 40, duration: 290 },
        { id: "c", label: "Generate", start: 330, duration: 310 },
        { id: "d", label: "Save", start: 640, duration: 160 },
      ]}
    />
  );
}
