"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Attachment } from "@/components/ai/attachment";
export default function AttachmentDemo() {
  const [show, set] = useState(true);
  return show ? (
    <div className="grid w-full max-w-sm gap-3 text-sm">
      <p>Can you turn these notes into a trail guide?</p>
      <Attachment className="w-full" name="Field notes.md" detail="14 KB" onRemove={() => set(false)} />
    </div>
  ) : (
    <Button variant="outline" onClick={() => set(true)}>
      Restore file
    </Button>
  );
}
