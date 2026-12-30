"use client";

import { Volume2Icon, VolumeXIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SoundProvider, soundNames, useSound } from "@/components/ui/sound";

function Board() {
  const { play, muted, setMuted } = useSound();
  return (
    <div className="w-full max-w-80">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-medium">Interface sounds</p>
        <Button size="sm" variant="ghost" onClick={() => setMuted(!muted)}>
          {muted ? <VolumeXIcon /> : <Volume2Icon />} {muted ? "Muted" : "On"}
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {soundNames.map((name) => (
          <Button key={name} variant="outline" className="capitalize" disabled={muted} onClick={() => play(name)}>
            {name}
          </Button>
        ))}
      </div>
    </div>
  );
}

export default function SoundDemo() {
  return (
    <SoundProvider>
      <Board />
    </SoundProvider>
  );
}
