"use client";
import { useState, useEffect } from "react";
import { useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { VoiceInput } from "@/components/ai/voice-input";
export default function VoiceInputDemo() {
  const reduced = useReducedMotion();
  const [result, set] = useState(""),
    [tick, advance] = useState(0);
  useEffect(() => {
    if (result) return;
    const id = setInterval(() => advance((t) => t + 1), 100);
    return () => clearInterval(id);
  }, [result]);
  const phase = reduced ? 0 : tick;
  return result ? (
    <div className="grid justify-items-center gap-3 text-sm">
      <p role="status">Recording {result.toLowerCase()}</p>
      <Button
        variant="outline"
        onClick={() => {
          advance(0);
          set("");
        }}
      >
        Record again
      </Button>
    </div>
  ) : (
    <VoiceInput
      elapsed={Math.floor(tick / 600) + ":" + String(Math.floor(tick / 10) % 60).padStart(2, "0")}
      levels={Array.from(
        { length: 44 },
        (_, i) => 0.08 + 0.85 * Math.abs(Math.sin((i + phase) * 0.85) * Math.cos((i + phase) * 0.21)),
      )}
      onCancel={() => set("Canceled")}
      onFinish={() => set("Finished")}
    />
  );
}
