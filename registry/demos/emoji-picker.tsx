"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { EmojiPicker } from "@/components/ui/emoji-picker";

export default function EmojiPickerDemo() {
  const [status, setStatus] = useState("🌱");
  return (
    <div className="flex flex-col items-center gap-2.5">
      <p className="text-[13px]">
        <span className="me-1.5">{status}</span> Your status
      </p>
      <Card className="overflow-hidden bg-popover">
        <EmojiPicker onPick={setStatus} />
      </Card>
    </div>
  );
}
