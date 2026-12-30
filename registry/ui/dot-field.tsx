"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type DotFieldProps = {
  /** Pixels between dots. */
  gap?: number;
  /** Pixels around the pointer that react. */
  reach?: number;
  className?: string;
};

/** A quiet dot grid that parts around the pointer. Place it in a positioned parent, behind content. */
export function DotField({ gap = 18, reach = 110, className }: DotFieldProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const canvas = ref.current;
    const pen = canvas?.getContext("2d");
    if (!canvas || !pen) return;
    let frame = 0;
    let width = 0;
    let height = 0;
    let color = "";
    let brand = "";
    const pointer = { x: -999, y: -999, power: 0, aim: 0 };
    const draw = () => {
      frame = 0;
      pointer.power += (pointer.aim - pointer.power) * 0.12;
      pen.clearRect(0, 0, width, height);
      for (let y = gap / 2; y < height; y += gap) {
        for (let x = gap / 2; x < width; x += gap) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          const near = Math.max(0, 1 - distance / reach) ** 2 * pointer.power;
          pen.globalAlpha = 0.2 + near * 0.8;
          pen.fillStyle = near > 0.04 ? brand : color;
          pen.beginPath();
          pen.arc(x + (dx / distance) * near * 16, y + (dy / distance) * near * 16, 1 + near * 1.6, 0, 7);
          pen.fill();
        }
      }
      if (Math.abs(pointer.aim - pointer.power) > 0.004) frame = requestAnimationFrame(draw);
    };
    const queue = () => {
      frame ||= requestAnimationFrame(draw);
    };
    const size = () => {
      const scale = Math.min(devicePixelRatio, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * scale;
      canvas.height = height * scale;
      pen.setTransform(scale, 0, 0, scale, 0, 0);
      const style = getComputedStyle(canvas);
      color = style.color;
      brand = style.getPropertyValue("--brand");
      queue();
    };
    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.aim = pointer.x > -reach && pointer.y > -reach && pointer.x < width + reach && pointer.y < height + reach ? 1 : 0;
      queue();
    };
    const resize = new ResizeObserver(size);
    resize.observe(canvas);
    const theme = new MutationObserver(size);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    if (!reduce) window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, [gap, reach, reduce]);
  return <canvas ref={ref} aria-hidden data-slot="dot-field" className={cn("pointer-events-none absolute inset-0 size-full text-foreground", className)} />;
}
