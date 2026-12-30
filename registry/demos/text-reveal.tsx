"use client";

import { RotateCwIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TextReveal } from "@/components/ui/text-reveal";

export default function TextRevealDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex max-w-88 flex-col items-center gap-5 text-center">
      <TextReveal key={run} as="h2" className="text-3xl font-medium tracking-tight">
        Close the books before lunch
      </TextReveal>
      <Button size="sm" variant="ghost" onClick={() => setRun(run + 1)}>
        <RotateCwIcon /> Play again
      </Button>
    </div>
  );
}
