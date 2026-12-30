"use client";

import { useEffect, useRef, useState } from "react";
import { VideoPlayer } from "@/components/ui/video-player";

/** One frame of a small boat on flat paper waves. */
function drawSea(pen: CanvasRenderingContext2D, t: number) {
  pen.fillStyle = "#dfe7ec";
  pen.fillRect(0, 0, 480, 270);
  const rock = Math.sin(t * 1.6);
  pen.save();
  pen.translate(238 + t * 9, 146 + rock * 3);
  pen.rotate(rock * 0.05);
  pen.fillStyle = "#f7f4ec";
  pen.fill(new Path2D("M-2-86v74h-46z"));
  pen.fillStyle = "#c9543f";
  pen.fill(new Path2D("M4-70v58h34z"));
  pen.fillStyle = "#22384f";
  pen.fill(new Path2D("M-54-6H52C46 14 34 22 20 22h-46C-40 22-50 12-54-6z"));
  pen.restore();
  ["#7fa3bd", "#4f7c9d", "#2c587b", "#173c5a"].forEach((shade, layer) => {
    pen.fillStyle = shade;
    pen.beginPath();
    pen.moveTo(0, 270);
    for (let x = 0; x <= 480; x += 6) pen.lineTo(x, 158 + layer * 27 + Math.abs(Math.sin(x / 46 + layer * 0.9 + t * (0.5 + layer * 0.16))) * -14);
    pen.lineTo(480, 270);
    pen.fill();
  });
}

/** Records a few seconds of it, so the demo needs no video file. */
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
    drawSea(pen, t);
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
  const still = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const pen = still.current?.getContext("2d");
    if (pen) drawSea(pen, 0);
  }, []);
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
      {src ? <VideoPlayer src={src} title="Out past the harbor" /> : <canvas ref={still} width={480} height={270} role="img" aria-label="A small boat at sea" className="block w-full rounded-2xl" />}
    </div>
  );
}
