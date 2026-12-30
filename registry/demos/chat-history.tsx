"use client";
import { Card } from "@/components/ui/card";
import { ChatHistory } from "@/components/ai/chat-history";
export default function ChatHistoryDemo() {
  return (
    <Card className="w-full max-w-sm p-(--pad)">
      <ChatHistory
        className="max-w-none"
        defaultValue="1"
        items={["Interview themes", "April field report", "Triage search issues", "Plan the next study"].map(
          (label, i) => ({ label, id: String(i), group: i < 2 ? "Today" : "Last week" }),
        )}
      />
    </Card>
  );
}
