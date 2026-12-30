"use client";

import { MaximizeIcon, PauseIcon, PlayIcon, Volume2Icon, VolumeXIcon } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { clock } from "@/components/ui/audio-player";
import { IconSwap } from "@/components/ui/icon-swap";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export type VideoPlayerProps = {
  src: string;
  /** Names the video. */
  title: string;
  poster?: string;
  /** WebVTT caption files. */
  captions?: { src: string; language: string; label: string }[];
  className?: string;
};

const control = "grid size-9 shrink-0 cursor-default place-items-center rounded-full outline-none hover:bg-white/15 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white [&_svg]:size-4.5";

/** Space or K plays, arrows seek, M mutes and F goes full screen. */
export function VideoPlayer({ src, title, poster, captions = [], className }: VideoPlayerProps) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const hide = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [awake, setAwake] = useState(true);
  useEffect(() => () => clearTimeout(hide.current), []);
  const wake = () => {
    setAwake(true);
    clearTimeout(hide.current);
    hide.current = setTimeout(() => setAwake(false), 2200);
  };
  const toggle = () => {
    const node = video.current;
    if (!node) return;
    if (node.paused) void node.play().catch(() => setFailed(true));
    else node.pause();
  };
  const seek = (to: number) => {
    if (!video.current || !length) return;
    video.current.currentTime = Math.max(0, Math.min(length, to));
    setTime(video.current.currentTime);
  };
  const mute = () => {
    if (!video.current) return;
    video.current.muted = !muted;
    setMuted(!muted);
  };
  const expand = () => void (document.fullscreenElement ? document.exitFullscreen() : frame.current?.requestFullscreen?.());
  const onKeyDown = (event: KeyboardEvent) => {
    const onButton = (event.target as HTMLElement).tagName === "BUTTON";
    const act = { k: toggle, " ": onButton ? undefined : toggle, m: mute, f: expand, ArrowRight: () => seek(time + 5), ArrowLeft: () => seek(time - 5) }[event.key];
    if (!act || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    act();
    wake();
  };
  const shown = awake || !playing;
  return (
    <div
      ref={frame}
      role="region"
      aria-label={title}
      data-slot="video-player"
      onKeyDown={onKeyDown}
      onPointerMove={wake}
      onFocus={wake}
      className={cn("relative aspect-video w-full overflow-hidden rounded-2xl bg-black text-white", !shown && "cursor-none", className)}
    >
      <video
        ref={video}
        src={src}
        poster={poster}
        playsInline
        preload="metadata"
        className="size-full"
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onError={() => setFailed(true)}
        onLoadedMetadata={(event) => setLength(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onProgress={(event) => {
          const { buffered } = event.currentTarget;
          if (buffered.length) setLoaded(buffered.end(buffered.length - 1));
        }}
      >
        {captions.map((track, i) => (
          <track key={track.src} kind="captions" src={track.src} srcLang={track.language} label={track.label} default={i === 0} />
        ))}
      </video>
      {failed ? <p role="alert" className="absolute inset-0 grid place-items-center text-sm">This video could not be played.</p> : null}
      {!playing && !failed ? (
        <button type="button" aria-label={`Play ${title}`} onClick={toggle} className="absolute inset-0 m-auto grid size-16 cursor-default place-items-center rounded-full bg-black/45 shadow-lg ring-1 ring-white/20 backdrop-blur-md transition-[scale] duration-300 ease-spring outline-none hover:scale-106 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-94">
          <PlayIcon className="size-6 translate-x-0.5 fill-current" />
        </button>
      ) : null}
      {waiting && playing ? <Spinner className="absolute inset-0 m-auto size-8" label="Buffering" /> : null}
      <div className={cn("absolute inset-x-2.5 bottom-2.5 flex items-center gap-1 rounded-2xl bg-black/50 p-1 ring-1 ring-white/12 backdrop-blur-md transition-[opacity,translate] duration-300 ease-out", !shown && "translate-y-2 opacity-0")}>
        <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle} className={control}>
          <IconSwap state={playing}>{playing ? <PauseIcon className="fill-current" /> : <PlayIcon className="fill-current" />}</IconSwap>
        </button>
        <span className="min-w-9 text-end text-xs tabular-nums">{clock(time)}</span>
        <div className="group/bar relative mx-1.5 flex h-6 min-w-0 flex-1 items-center rounded-full has-focus-visible:outline-2 has-focus-visible:outline-white">
          <div aria-hidden className="relative h-1 w-full overflow-hidden rounded-full bg-white/20 transition-[height] duration-200 group-hover/bar:h-1.5">
            <div className="absolute inset-y-0 start-0 bg-white/25" style={{ width: `${length ? (loaded / length) * 100 : 0}%` }} />
            <div className="absolute inset-y-0 start-0 bg-white" style={{ width: `${length ? (time / length) * 100 : 0}%` }} />
          </div>
          <input type="range" aria-label="Position" aria-valuetext={`${clock(time)} of ${clock(length)}`} min={0} max={length || 1} step={0.1} value={time} onChange={(event) => seek(Number(event.target.value))} className="absolute inset-0 cursor-pointer opacity-0" />
        </div>
        <span className="min-w-9 text-xs tabular-nums">{clock(length)}</span>
        <button type="button" aria-label={muted ? "Unmute" : "Mute"} onClick={mute} className={control}>
          <IconSwap state={muted}>{muted ? <VolumeXIcon /> : <Volume2Icon />}</IconSwap>
        </button>
        <button type="button" aria-label="Full screen" onClick={expand} className={cn(control, "max-[380px]:hidden")}>
          <MaximizeIcon />
        </button>
      </div>
    </div>
  );
}
