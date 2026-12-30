"use client";
import { useState } from "react";
import { AlignLeftIcon, ScanSearchIcon, PenLineIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SuggestionChips } from "@/components/ai/suggestion-chips";
export default function SuggestionChipsDemo() {
  const [text, set] = useState("");
  return (
    <div className="grid gap-3">
      <SuggestionChips
        items={[
          { label: "Summarize notes", icon: <AlignLeftIcon /> },
          { label: "Find themes", icon: <ScanSearchIcon /> },
          { label: "Draft an update", icon: <PenLineIcon /> },
        ]}
        onPick={set}
      />
      <Input
        aria-label="Prompt"
        placeholder="Choose a starting point"
        value={text}
        onChange={(e) => set(e.target.value)}
      />
    </div>
  );
}
