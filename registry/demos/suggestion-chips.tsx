"use client";
import { Card } from "@/components/ui/card";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { SuggestionChips } from "@/components/ai/suggestion-chips";
export default function SuggestionChipsDemo() {
  const [text, set] = useState("");
  return (
    <Card className="w-full max-w-md gap-4 p-(--pad) text-sm">
      <div>
        <h3 className="font-medium">April interviews</h3>
        <p className="mt-1 text-[13px] text-muted-foreground">Six transcripts from the checkout study</p>
      </div>
      <SuggestionChips
          items={[
            { label: "Summarize" },
            { label: "Find themes" },
            { label: "Draft a recap" },
          ]}
          onPick={set}
        />
        <Input
          aria-label="Prompt"
          placeholder="Ask about these interviews"
          value={text}
          onChange={(e) => set(e.target.value)}
        />
    </Card>
  );
}
