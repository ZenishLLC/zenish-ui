"use client";

import { TextScramble } from "@/components/ui/text-scramble";

export default function TextScrambleDemo() {
  return (
    <div className="flex flex-col items-center gap-2">
      <TextScramble className="text-2xl font-medium tracking-tight">gate b17, on time</TextScramble>
      <p className="text-[13px] text-muted-foreground">Hover to run it again</p>
    </div>
  );
}
