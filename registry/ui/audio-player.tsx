"use client";

import { PauseIcon, PlayIcon, RotateCcwIcon, RotateCwIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { IconSwap } from "@/components/ui/icon-swap";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

export type AudioPlayerProps = {
  src: string;
  title: string;
  artist?: string;
  /** Square picture. */
  artwork?: React.ReactNode;
  /** Known length in seconds, shown before the file loads. */
  duration?: number;
  className?: string;
};

export const clock = (seconds: number) => {
  const whole = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const rest = String(whole % 60).padStart(2, "0");
  return whole >= 3600 ? `${Math.floor(whole / 3600)}:${String(Math.floor(whole / 60) % 60).padStart(2, "0")}:${rest}` : `${Math.floor(whole / 60)}:${rest}`;
};
const speeds = [1, 1.25, 1.5, 2];

export function AudioPlayer({ src, title, artist, artwork, duration = 0, className }: AudioPlayerProps) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(duration);
  const [speed, setSpeed] = useState(1);
  const [failed, setFailed] = useState(false);
  const dragging = useRef(false);
  useEffect(() => {
    if (audio.current) audio.current.playbackRate = speed;
  }, [speed]);
  const seek = (to: number) => {
    const next = Math.max(0, Math.min(length || to, to));
    setTime(next);
    if (audio.current) audio.current.currentTime = next;
  };
  const toggle = async () => {
    if (!audio.current) return;
    if (playing) return audio.current.pause();
    try {
      await audio.current.play();
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };
  return (
    <section data-slot="audio-player" aria-label={title} className={cn("w-full max-w-80 rounded-3xl border border-border bg-card p-4 shadow-sm", className)}>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(event) => Number.isFinite(event.currentTarget.duration) && setLength(event.currentTarget.duration)}
        onTimeUpdate={(event) => !dragging.current && setTime(event.currentTarget.currentTime)}
      />
      <div className="flex items-center gap-3">
        {artwork ? <span className={cn("block size-14 shrink-0 overflow-hidden rounded-xl shadow-sm transition-transform duration-400 ease-out [&>*]:size-full", !playing && "scale-94")}>{artwork}</span> : null}
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{title}</p>
          <p className={cn("truncate text-[13px]", failed ? "text-destructive" : "text-muted-foreground")} role={failed ? "alert" : undefined}>
            {failed ? "This file could not be played." : artist}
          </p>
        </div>
      </div>
      <Slider
        aria-label="Position"
        className="mt-3"
        min={0}
        max={Math.max(1, Math.round(length))}
        value={Math.min(time, Math.max(1, length))}
        onValueChange={(next) => {
          dragging.current = true;
          setTime(next);
        }}
        onValueCommitted={(next) => {
          dragging.current = false;
          seek(next);
        }}
      />
      <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>{clock(time)}</span>
        <span>-{clock(length - time)}</span>
      </div>
      <div className="mt-1 grid grid-cols-[1fr_auto_1fr] items-center">
        <Button variant="ghost" size="sm" aria-label={`${speed}x speed`} className="w-fit tabular-nums" onClick={() => setSpeed(speeds[(speeds.indexOf(speed) + 1) % speeds.length]!)}>
          {speed}x
        </Button>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" shape="pill" aria-label="Back 15 seconds" onClick={() => seek(time - 15)}>
            <RotateCcwIcon />
          </Button>
          <Button size="icon-lg" shape="pill" aria-label={playing ? "Pause" : "Play"} onClick={toggle}>
            <IconSwap state={playing}>{playing ? <PauseIcon className="fill-current" /> : <PlayIcon className="translate-x-px fill-current" />}</IconSwap>
          </Button>
          <Button variant="ghost" size="icon" shape="pill" aria-label="Forward 15 seconds" onClick={() => seek(time + 15)}>
            <RotateCwIcon />
          </Button>
        </div>
      </div>
    </section>
  );
}
