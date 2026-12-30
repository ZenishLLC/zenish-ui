"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Attachment } from "@/components/ai/attachment";
export default function AttachmentDemo() {
  const [show, set] = useState(true);
  return show ? (
    <Attachment name="Field notes.md" detail="Markdown · 14 KB" onRemove={() => set(false)} />
  ) : (
    <Button variant="outline" onClick={() => set(true)}>
      Restore file
    </Button>
  );
}
