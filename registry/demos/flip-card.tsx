"use client";

import { FlipCard } from "@/components/ui/flip-card";

export default function FlipCardDemo() {
  return (
    <FlipCard
      aria-label="Show the translation"
      front={
        <>
          <span className="text-[13px] text-muted-foreground">Portuguese, card 4 of 20</span>
          <span className="my-auto text-4xl font-medium tracking-tight">saudade</span>
          <span className="text-[13px] text-muted-foreground">Tap to turn over</span>
        </>
      }
      back={
        <>
          <span className="text-[13px] text-muted-foreground">Noun</span>
          <span className="my-auto text-lg/7 text-pretty">A deep longing for someone or something that is far away or gone.</span>
          <span className="text-[13px] text-muted-foreground">Tenho saudades do mar.</span>
        </>
      }
    />
  );
}
