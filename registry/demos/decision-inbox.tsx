"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DecisionInbox } from "@/components/ai/decision-inbox";
export default function DecisionInboxDemo() {
  const [id, set] = useState("");
  const items = [
    { id: "a", request: "Publish release notes", actor: "Editor", age: "2 min" },
    { id: "b", request: "Read private drafts", actor: "Scout", age: "6 min" },
    { id: "c", request: "Send the weekly digest", actor: "Quill", age: "18 min" },
  ];
  return id ? (
    <div className="grid gap-3 text-sm">
      {items.find((i) => i.id === id)?.request}
      <Button variant="link" onClick={() => set("")}>
        Back to inbox
      </Button>
    </div>
  ) : (
    <DecisionInbox items={items} onReview={set} />
  );
}
