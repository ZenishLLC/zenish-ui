"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { VoiceSession } from "@/components/ai/voice-session";
export default function VoiceSessionDemo() {
  const [muted, mute] = useState(false),
    [ended, end] = useState(false);
  return ended ? (
    <Button onClick={() => end(false)}>Start session</Button>
  ) : (
    <VoiceSession level={0.62} speaking={false} muted={muted} onMute={mute} onEnd={() => end(true)} elapsed="02:18" />
  );
}
