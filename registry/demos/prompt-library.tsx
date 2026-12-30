"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PromptInput } from "@/components/ai/prompt-input";
import { PromptLibrary } from "@/components/ai/prompt-library";
export default function PromptLibraryDemo() {
  const [text, set] = useState("");
  return text ? (
    <div className="grid w-full max-w-sm gap-3">
      <PromptInput defaultValue={text} onSend={() => set("")} />
      <Button variant="ghost" onClick={() => set("")}>
        Back to library
      </Button>
    </div>
  ) : (
    <PromptLibrary
      prompts={[
        { title: "Weekly digest", text: "Summarize the last seven days of changes." },
        { title: "Review a patch", text: "Find risks and suggest a regression test." },
        { title: "Draft release notes", text: "Explain what changed for customers." },
      ]}
      onUse={set}
    />
  );
}
