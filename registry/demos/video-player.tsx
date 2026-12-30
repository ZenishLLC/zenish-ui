"use client";

import { useEffect, useState } from "react";
import { VideoPlayer } from "@/components/ui/video-player";

/** Records a few seconds of drawn waves, so the demo needs no video file. */
function record(onReady: (url: string) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 270;
  const pen = canvas.getContext("2d");
  if (!pen || typeof MediaRecorder === "undefined" || !canvas.captureStream) return () => {};
  const recorder = new MediaRecorder(canvas.captureStream(24));
  const parts: Blob[] = [];
  let frame = 0;
  let stopped = false;
  const begin = performance.now();
  const draw = (now: number) => {
    const t = (now - begin) / 1000;
    const sky = pen.createLinearGradient(0, 0, 0, 270);
    sky.addColorStop(0, "#27406e");
    sky.addColorStop(1, "#e7a977");
    pen.fillStyle = sky;
    pen.fillRect(0, 0, 480, 270);
    pen.fillStyle = "#fbe3bd";
    pen.beginPath();
    pen.arc(330, 120 + t * 5, 28, 0, 7);
    pen.fill();
    for (let layer = 0; layer < 4; layer++) {
      pen.fillStyle = ["#46608f", "#35507f", "#263f6b", "#182c50"][layer]!;
      pen.beginPath();
      pen.moveTo(0, 270);
      for (let x = 0; x <= 480; x += 8) pen.lineTo(x, 160 + layer * 26 + Math.sin(x / (60 - layer * 6) + t * (1 + layer * 0.4)) * 9);
      pen.lineTo(480, 270);
      pen.fill();
    }
    if (t > 4) recorder.stop();
    else frame = requestAnimationFrame(draw);
  };
  recorder.ondataavailable = (event) => parts.push(event.data);
  recorder.onstop = () => !stopped && onReady(URL.createObjectURL(new Blob(parts, { type: recorder.mimeType })));
  recorder.start();
  frame = requestAnimationFrame(draw);
  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    if (recorder.state !== "inactive") recorder.stop();
  };
}

export default function VideoPlayerDemo() {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    let url: string | undefined;
    const stop = record((ready) => {
      url = ready;
      setSrc(ready);
    });
    return () => {
      stop();
      if (url) URL.revokeObjectURL(url);
    };
  }, []);
  return (
    <div className="w-full max-w-md">
      {src ? <VideoPlayer src={src} title="Evening swell" /> : <div className="grid aspect-video place-items-center rounded-2xl bg-foreground/6 text-[13px] text-muted-foreground">Drawing a short film</div>}
    </div>
  );
}
