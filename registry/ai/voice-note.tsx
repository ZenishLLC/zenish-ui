"use client";
import { type ComponentProps, useState, useEffect, useRef } from "react";
import { PauseIcon, PlayIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <div
      data-slot="voice-note"
      className={cn(
        "w-full max-w-sm min-w-0 rounded-2xl border bg-card p-4 text-sm shadow-sm wrap-anywhere",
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
        <input
          className="min-w-0 grow accent-brand"
          type="range"
          min="0"
          max={duration || 1}
          step=".01"
          disabled={!duration}
          aria-label="Playback position"
          value={time}
          onChange={(e) => {
            if (audio.current) audio.current.currentTime = e.target.valueAsNumber;
            setTime(e.target.valueAsNumber);
          }}
        />
        <span className="text-xs tabular-nums">
          {time.toFixed(1)} / {duration.toFixed(1)}s
        </span>
      </div>
      {error && <p role="alert">Could not play audio. Check the file and try again.</p>}
      <p className="mt-3 text-[13px] leading-5">{transcript}</p>
    </div>
  );
}
