"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type Voice = { from: number; to?: number; at?: number; length: number; gain?: number; type?: OscillatorType };

/** Drawn with oscillators, so there are no files to load. Quiet by design. */
const sounds = {
  tap: [{ from: 520, to: 380, length: 0.045, gain: 0.5 }],
  on: [{ from: 420, to: 640, length: 0.07 }],
  off: [{ from: 560, to: 340, length: 0.07 }],
  open: [{ from: 260, to: 520, length: 0.12, gain: 0.5 }],
  close: [{ from: 480, to: 240, length: 0.1, gain: 0.5 }],
  success: [{ from: 523, length: 0.1 }, { from: 784, at: 0.08, length: 0.2 }],
  error: [{ from: 230, length: 0.1, type: "triangle" }, { from: 184, at: 0.11, length: 0.18, type: "triangle" }],
  notify: [{ from: 880, length: 0.12, gain: 0.6 }, { from: 1175, at: 0.1, length: 0.28, gain: 0.5 }],
  send: [{ from: 340, to: 900, length: 0.16, gain: 0.5 }],
  tick: [{ from: 1500, to: 1100, length: 0.014, gain: 0.35, type: "square" }],
  delete: [{ from: 320, to: 90, length: 0.17, type: "triangle" }],
  pop: [{ from: 300, to: 760, length: 0.05 }],
} satisfies Record<string, Voice[]>;
export type SoundName = keyof typeof sounds;
export const soundNames = Object.keys(sounds) as SoundName[];

type Player = { play: (name: SoundName) => void; muted: boolean; setMuted: (muted: boolean) => void };
const SoundContext = createContext<Player>({ play: () => {}, muted: true, setMuted: () => {} });

/** Without a provider every call is silent, so components can use sound safely. */
export const useSound = () => useContext(SoundContext);

export type SoundProviderProps = { children: ReactNode; /** 0 to 1. */ volume?: number; defaultMuted?: boolean };

/** Remembers the mute choice in `localStorage.sound`. Always give people a way to turn it off. */
export function SoundProvider({ children, volume = 0.35, defaultMuted = false }: SoundProviderProps) {
  const [muted, setMuted] = useState(defaultMuted);
  const audio = useRef<AudioContext>(undefined);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("sound");
      if (saved) setMuted(saved === "off");
    } catch {
      // Storage can be blocked. The choice then lasts for this visit.
    }
    return () => void audio.current?.close();
  }, []);
  const play = (name: SoundName) => {
    if (muted || typeof AudioContext === "undefined") return;
    // Browsers allow audio only after an interaction, so the context is made on first use.
    const context = (audio.current ??= new AudioContext());
    if (context.state === "suspended") void context.resume();
    const start = context.currentTime + 0.005;
    for (const voice of sounds[name] as Voice[]) {
      const tone = context.createOscillator();
      const gain = context.createGain();
      const from = start + (voice.at ?? 0);
      tone.type = voice.type ?? "sine";
      tone.frequency.setValueAtTime(voice.from, from);
      if (voice.to) tone.frequency.exponentialRampToValueAtTime(voice.to, from + voice.length);
      gain.gain.setValueAtTime(0, from);
      gain.gain.linearRampToValueAtTime(volume * 0.4 * (voice.gain ?? 0.8), from + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, from + voice.length + 0.03);
      tone.connect(gain).connect(context.destination);
      tone.start(from);
      tone.stop(from + voice.length + 0.05);
    }
  };
  const mute = (next: boolean) => {
    setMuted(next);
    try {
      localStorage.setItem("sound", next ? "off" : "on");
    } catch {
      // See above.
    }
  };
  return <SoundContext value={{ play, muted, setMuted: mute }}>{children}</SoundContext>;
}
