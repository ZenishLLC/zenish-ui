"use client";

import { useRef } from "react";
import { ScrollProgress } from "@/components/ui/scroll-progress";

const story = [
  "The old ferry timetable was printed once a year and wrong by March. Tides moved, engines failed, and the only reliable source was the woman at the kiosk.",
  "She kept a notebook. Every delay went in, with the weather beside it. After six winters she could tell you, to the quarter hour, when a boat would leave.",
  "When the harbor finally built an app, they asked for her notebook first. The forecast it makes today still starts from her handwriting.",
  "Most good software begins this way: with someone who has been paying attention for years.",
];

export default function ScrollProgressDemo() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} tabIndex={0} role="region" aria-label="Article" className="relative h-72 w-full max-w-80 overflow-y-auto rounded-2xl border border-border bg-card shadow-sm outline-none focus-visible:outline-2 focus-visible:outline-ring">
      <ScrollProgress container={box} />
      <article className="flex flex-col gap-3 p-5 text-sm/6">
        <h2 className="text-lg font-medium">The kiosk notebook</h2>
        {story.map((paragraph) => (
          <p key={paragraph.slice(0, 12)}>{paragraph}</p>
        ))}
      </article>
    </div>
  );
}
