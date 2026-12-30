"use client";
import { ChatHistory } from "@/components/ai/chat-history";
export default function ChatHistoryDemo() {
  return (
    <ChatHistory
      defaultValue="1"
      items={["Interview themes", "April field report", "Triage search issues", "Plan the next study"].map(
        (label, i) => ({ label, id: String(i), group: i < 2 ? "Today" : "Last week" }),
      )}
    />
  );
}
