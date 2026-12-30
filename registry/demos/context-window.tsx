"use client";
import { ContextWindow } from "@/components/ai/context-window";
export default function ContextWindowDemo() {
  return (
    <ContextWindow
      limit={128000}
      sections={[
        { label: "Instructions", tokens: 8400 },
        { label: "Conversation", tokens: 42400 },
        { label: "Tool results", tokens: 21400 },
        { label: "Attachments", tokens: 10900 },
      ]}
    />
  );
}
