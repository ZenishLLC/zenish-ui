"use client";
import { FlameGraph } from "@/components/ai/flame-graph";
export default function FlameGraphDemo() {
  return (
    <FlameGraph
      defaultValue="c"
      spans={[
        { id: "a", label: "Render page", depth: 0, start: 0, duration: 800 },
        { id: "b", label: "Layout", depth: 1, start: 0, duration: 320 },
        { id: "c", label: "Paint", depth: 1, start: 320, duration: 480 },
        { id: "d", label: "Text", depth: 2, start: 0, duration: 180 },
        { id: "f", label: "Grid", depth: 2, start: 180, duration: 140 },
        { id: "e", label: "Images", depth: 2, start: 320, duration: 320 },
      ]}
    />
  );
}
