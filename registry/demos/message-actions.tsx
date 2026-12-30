"use client";
import { Card } from "@/components/ui/card";
import { useState } from "react";
import { BookmarkIcon } from "lucide-react";
import { ResponseFeedback } from "@/components/ai/response-feedback";
import { MessageActions } from "@/components/ai/message-actions";
export default function MessageActionsDemo() {
  const reply = "Four people lost their filters when they refreshed the page. Two had bookmarked the results and expected to see the same list.";
  const [saved, set] = useState(false);
  return (
    <Card className="w-full max-w-md gap-4 p-(--pad) text-sm">
      <h3 className="font-medium">What came up in the interviews?</h3>
      <p className="leading-6 text-pretty">{reply}</p>
      <MessageActions
        text={reply}
        actions={[
          {
            label: saved ? "Unsave" : "Save",
            icon: <BookmarkIcon className={saved ? "fill-current" : ""} />,
            run: () => set(!saved),
          },
        ]}
      >
        <ResponseFeedback />
      </MessageActions>
    </Card>
  );
}
