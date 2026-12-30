"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type ImageTrailProps = {
  /** Pictures dropped in turn. */
  images: ReactNode[];
  children?: ReactNode;
  /** Pixels between pictures. */
  gap?: number;
  size?: number;
  className?: string;
};

/** Pictures fall behind the pointer as it moves. Decoration only, so touch and reduced motion skip it. */
export function ImageTrail({ images, children, gap = 70, size = 104, className }: ImageTrailProps) {
  const reduce = useReducedMotion();
  const last = useRef<{ x: number; y: number; n: number }>({ x: -999, y: -999, n: 0 });
  const [drops, setDrops] = useState<{ n: number; x: number; y: number; dx: number }[]>([]);
  return (
    <div
      data-slot="image-trail"
      onPointerMove={(event) => {
        if (reduce || event.pointerType !== "mouse" || !images.length) return;
        const box = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - box.left;
        const y = event.clientY - box.top;
        const from = last.current;
        if (Math.hypot(x - from.x, y - from.y) < gap) return;
        const n = from.n + 1;
        last.current = { x, y, n };
        setDrops((list) => [...list.slice(-6), { n, x, y, dx: from.x < 0 ? 0 : x - from.x }]);
        setTimeout(() => setDrops((list) => list.filter((drop) => drop.n !== n)), 750);
      }}
      className={cn("relative isolate overflow-hidden", className)}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-1">
        <AnimatePresence>
          {drops.map((drop) => (
            <motion.div
              key={drop.n}
              initial={{ opacity: 0, scale: 0.5, x: -drop.dx * 0.3 }}
              animate={{ opacity: 1, scale: 1, x: 0, rotate: ((drop.n * 47) % 17) - 8 }}
              exit={{ opacity: 0, scale: 0.7, y: 24 }}
              transition={{ ...motionPresets.glide, opacity: motionPresets.fade }}
              className="absolute overflow-hidden rounded-2xl shadow-lg [&>*]:size-full [&>*]:object-cover"
              style={{ width: size, height: size * 1.2, left: drop.x - size / 2, top: drop.y - size * 0.6, zIndex: drop.n }}
            >
              {images[drop.n % images.length]}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {children}
    </div>
  );
}
