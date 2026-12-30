"use client";
import { Message } from "@/components/ai/message";
import { ThinkingIndicator } from "@/components/ai/thinking-indicator";
export default function ThinkingIndicatorDemo() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <Message author="user" text="Which trail is flatter?" />
      <ThinkingIndicator label="Reading the field notes" elapsed="12s" />
    </div>
  );
}
