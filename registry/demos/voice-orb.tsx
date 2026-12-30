"use client";
import { VoiceOrb } from "@/components/ai/voice-orb";
export default function VoiceOrbDemo() {
  return (
    <div className="flex gap-4">
      {(["listening", "speaking", "muted"] as const).map((state) => (
        <div key={state} className="grid justify-items-center gap-2 text-xs capitalize">
          <VoiceOrb state={state} level={state === "speaking" ? 0.85 : 0.25} className="size-20" />
          {state}
        </div>
      ))}
    </div>
  );
}
