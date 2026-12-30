"use client";

import { MenuIcon, MicIcon, MicOffIcon, PauseIcon, PlayIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { IconSwap } from "@/components/ui/icon-swap";

export default function IconSwapDemo() {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [open, setOpen] = useState(false);
  return (
    <div className="flex gap-2">
      <Button variant="outline" size="icon-lg" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)}>
        <IconSwap state={playing}>{playing ? <PauseIcon /> : <PlayIcon />}</IconSwap>
      </Button>
      <Button variant="outline" size="icon-lg" aria-label={muted ? "Unmute" : "Mute"} onClick={() => setMuted(!muted)}>
        <IconSwap state={muted} effect="roll">{muted ? <MicOffIcon /> : <MicIcon />}</IconSwap>
      </Button>
      <Button variant="outline" size="icon-lg" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
        <IconSwap state={open} effect="turn">{open ? <XIcon /> : <MenuIcon />}</IconSwap>
      </Button>
    </div>
  );
}
