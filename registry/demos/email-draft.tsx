"use client";
import { useState } from "react";
import { EmailDraft } from "@/components/ai/email-draft";
export default function EmailDraftDemo() {
  const [sent, set] = useState(false);
  return sent ? (
    <p role="status">Demo email sent</p>
  ) : (
    <EmailDraft
      defaultValue={{
        to: "mara@example.org",
        subject: "Trail map review",
        body: "Hi Mara,\n\nThe trail map is ready. Could you check the new ridge route by Friday?",
      }}
      onSend={() => set(true)}
    />
  );
}
