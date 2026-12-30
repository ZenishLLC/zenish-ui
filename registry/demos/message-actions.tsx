"use client";
import { useState } from "react";
import { BookmarkIcon } from "lucide-react";
import { ResponseFeedback } from "@/components/ai/response-feedback";
import { MessageActions } from "@/components/ai/message-actions";
export default function MessageActionsDemo() {
  const [saved, set] = useState(false);
  return (
    <MessageActions
      text="Four interviews are ready for review."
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
  );
}
