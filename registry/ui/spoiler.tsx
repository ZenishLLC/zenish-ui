"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type SpoilerProps = { children: ReactNode; /** Says what is hidden, such as "Reveal the answer". */ label?: string; defaultShown?: boolean; onReveal?: () => void; className?: string };

/** Hides words under drifting dust that blows away from the pointer when pressed. */
export function Spoiler({ children, label = "Reveal hidden text", defaultShown = false, onReveal, className }: SpoilerProps) {
  const [shown, setShown] = useState(defaultShown);
  const [gone, setGone] = useState(defaultShown);
  const canvas = useRef<HTMLCanvasElement>(null);
  const burst = useRef<{ x: number; y: number } | null>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const node = canvas.current;
    const pen = node?.getContext("2d");
    if (gone || !node || !pen) return;
    const scale = Math.min(devicePixelRatio, 2);
    const width = node.clientWidth;
    const height = node.clientHeight;
    node.width = width * scale;
    node.height = height * scale;
    pen.scale(scale, scale);
    const dots = Array.from({ length: Math.min(900, Math.round((width * height) / 9)) }, () => ({ x: Math.random() * width, y: Math.random() * height, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, size: 0.5 + Math.random() * 0.8, life: Math.random() }));
    let frame = 0;
    let fade = 1;
    const draw = () => {
      pen.clearRect(0, 0, width, height);
      pen.fillStyle = getComputedStyle(node).color;
      const from = burst.current;
      if (from) fade -= 0.028;
      for (const dot of dots) {
        if (from) {
          const dx = dot.x - from.x;
          const dy = dot.y - from.y;
          const push = 0.9 / Math.max(6, Math.hypot(dx, dy));
          dot.vx += dx * push * 0.3;
          dot.vy += dy * push * 0.3;
        } else {
          if (dot.x < 0 || dot.x > width) dot.vx *= -1;
          if (dot.y < 0 || dot.y > height) dot.vy *= -1;
        }
        dot.x += dot.vx;
        dot.y += dot.vy;
        dot.life += 0.02;
        pen.globalAlpha = Math.max(0, fade) * (0.35 + 0.6 * Math.abs(Math.sin(dot.life)));
        pen.fillRect(dot.x, dot.y, dot.size, dot.size);
      }
      if (fade <= 0) return setGone(true);
      if (!reduce) frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [gone, reduce]);
  if (gone) return <span data-slot="spoiler" className={className}>{children}</span>;
  return (
    <span data-slot="spoiler" className={cn("relative inline-block", className)}>
      <span inert={!shown} className={cn("transition-[opacity,filter] duration-500 ease-out", !shown && "opacity-0 blur-xs")}>{children}</span>
      <button
        type="button"
        aria-label={label}
        disabled={shown}
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          burst.current = { x: (event.clientX || box.left + box.width / 2) - box.left, y: (event.clientY || box.top + box.height / 2) - box.top };
          setShown(true);
          if (reduce) setGone(true);
          onReveal?.();
        }}
        className="absolute -inset-x-1 -inset-y-0.5 cursor-default rounded-md outline-none focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none"
      >
        <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
      </button>
    </span>
  );
}
