"use client";
import { type ComponentProps, useState, useEffect, useRef } from "react";
import { PauseIcon, PlayIcon } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type VoiceNoteProps = Omit<ComponentProps<"div">, keyof VoiceNoteData> & VoiceNoteData;
type VoiceNoteData = { src: string; transcript: string };
export function VoiceNote({ src, transcript, className, ...props }: VoiceNoteProps) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false),
    [time, setTime] = useState(0),
    [duration, setDuration] = useState(0),
    [error, fail] = useState(false);
  useEffect(() => {
    setPlaying(false);
    setTime(0);
    const length = audio.current?.duration;
    setDuration(length && Number.isFinite(length) ? length : 0);
    fail(false);
  }, [src]);
  return (
    <Card
      data-slot="voice-note"
      className={cn(
        "w-full max-w-md min-w-0 p-(--pad) text-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <audio
        key={src}
        ref={audio}
        src={src}
        preload="metadata"
        onDurationChange={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration);
        }}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => fail(true)}
      />
      <div className="flex items-center gap-3">
        <Button
          size="icon"
          shape="pill"
          aria-label={playing ? "Pause" : "Play"}
          onClick={() => {
            const el = audio.current;
            if (!el) return;
            if (playing) el.pause();
            else {
              fail(false);
              el.play().catch(() => fail(true));
            }
          }}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </Button>
        <Slider
          className="min-w-0 flex-1"
          min={0}
          max={duration || 1}
          step={0.01}
          disabled={!duration}
          aria-label="Playback position"
          value={time}
          onValueChange={(next) => {
            if (audio.current) audio.current.currentTime = next;
            setTime(next);
          }}
        />
        <span className="text-xs text-muted-foreground tabular-nums">
          {time.toFixed(1)} / {duration.toFixed(1)}s
        </span>
      </div>
      {error && <p role="alert">Could not play audio. Check the file and try again.</p>}
      <p className="mt-4 border-t pt-4 leading-6">{transcript}</p>
    </Card>
  );
}
