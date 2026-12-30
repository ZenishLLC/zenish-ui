"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { VoiceInput } from "@/components/ai/voice-input";
export default function VoiceInputDemo() {
  const [result, set] = useState(""),
    [tick, advance] = useState(0);
  useEffect(() => {
    if (result) return;
    const id = setInterval(() => advance((t) => t + 1), 100);
    return () => clearInterval(id);
  }, [result]);
  return result ? (
    <Button
      variant="outline"
      onClick={() => {
        advance(0);
        set("");
      }}
    >
      {result} · Record again
    </Button>
  ) : (
    <VoiceInput
      elapsed={Math.floor(tick / 10) + "s"}
      levels={Array.from(
        { length: 44 },
        (_, i) => 0.08 + 0.85 * Math.abs(Math.sin((i + tick) * 0.85) * Math.cos((i + tick) * 0.21)),
      )}
      onCancel={() => set("Canceled")}
      onFinish={() => set("Finished")}
    />
  );
}
