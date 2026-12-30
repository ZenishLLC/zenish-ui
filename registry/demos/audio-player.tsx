"use client";

import { useEffect, useState } from "react";
import { AudioPlayer } from "@/components/ui/audio-player";

/** Builds a short, quiet chord so the demo needs no audio file. */
function chord(seconds = 12, rate = 8000) {
  const samples = seconds * rate;
  const view = new DataView(new ArrayBuffer(44 + samples));
  const text = (at: number, value: string) => [...value].forEach((char, i) => view.setUint8(at + i, char.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, "data");
  view.setUint32(40, samples, true);
  for (let i = 0; i < samples; i++) {
    const t = i / rate;
    const swell = Math.sin((Math.PI * (t % 4)) / 4);
    const root = [220, 174.6, 196][Math.floor(t / 4) % 3]!;
    view.setUint8(44 + i, 128 + 22 * swell * [1, 1.25, 1.5].reduce((sum, step) => sum + Math.sin(2 * Math.PI * root * step * t) / 3, 0));
  }
  return new Blob([view], { type: "audio/wav" });
}

export default function AudioPlayerDemo() {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    const url = URL.createObjectURL(chord());
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, []);
  return (
    <AudioPlayer
      src={src ?? "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA="}
      title="Slow water"
      artist="Field recordings, part 3"
      duration={12}
      artwork={
        <svg viewBox="0 0 56 56" aria-hidden>
          <rect width="56" height="56" fill="color-mix(in oklab, var(--chart-2) 30%, white)" />
          {[14, 24, 34, 44].map((y, i) => (
            <path key={y} d={`M0 ${y}q14-${8 - i} 28 0t28 0v${56 - y}H0z`} fill="var(--chart-2)" opacity={0.3 + i * 0.2} />
          ))}
        </svg>
      }
    />
  );
}
