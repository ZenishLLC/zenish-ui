"use client";
import { useState } from "react";
import { Select } from "@/components/ui/select";
import { PromptInput } from "@/components/ai/prompt-input";
export default function PromptInputDemo() {
  const [busy, set] = useState(false);
  return (
    <PromptInput
      defaultValue="Find the main themes in these interviews."
      model={
        <Select
          aria-label="Model"
          size="sm"
          defaultValue="Fast"
          options={["Fast", "Large"].map((label) => ({ value: label, label }))}
          className="w-24"
        />
      }
      onSend={() => set(true)}
      onStop={busy ? () => set(false) : undefined}
    />
  );
}
