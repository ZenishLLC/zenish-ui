"use client";
import { ToolCall } from "@/components/ai/tool-call";
export default function ToolCallDemo() {
  return (
    <ToolCall
      defaultValue
      name="Search docs"
      input={'{ "query": "retry policy" }'}
      output="Found 3 matches in the client guide."
      state="done"
      duration="314 ms"
    />
  );
}
