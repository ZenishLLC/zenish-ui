"use client";
import { type ComponentProps } from "react";
import { MicOffIcon, MicIcon, PhoneOffIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VoiceOrb } from "@/components/ai/voice-orb";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type VoiceSessionProps = Omit<ComponentProps<"div">, keyof VoiceSessionData> & VoiceSessionData;
type VoiceSessionData = {
  level: number;
  speaking: boolean;
  muted: boolean;
  onMute: (v: boolean) => void;
  onEnd: () => void;
  elapsed: string;
};
export function VoiceSession({
  level,
  speaking,
  muted,
  onMute,
  onEnd,
  elapsed,
  className,
  ...props
}: VoiceSessionProps) {
  const state = muted ? "muted" : speaking ? "speaking" : "listening";
  return (
    <Card data-slot="voice-session" className={cn("w-full max-w-xs items-center gap-1 p-(--pad) text-sm", className)} {...props}>
      <VoiceOrb level={level} state={state} />
      <p role="status" className="font-medium capitalize">
        {state}
      </p>
      <span className="text-xs text-muted-foreground tabular-nums">{elapsed}</span>
      <div className="mt-4 flex gap-3">
        <Button
          shape="pill"
          variant="outline"
          size="icon-lg"
          aria-label="Mute microphone"
          aria-pressed={muted}
          onClick={() => onMute(!muted)}
        >
          {muted ? <MicOffIcon /> : <MicIcon />}
        </Button>
        <Button shape="pill" variant="destructive" size="icon-lg" aria-label="End call" onClick={onEnd}>
          <PhoneOffIcon />
        </Button>
      </div>
    </Card>
  );
}
