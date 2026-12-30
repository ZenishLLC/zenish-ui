"use client";

import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform, type HTMLMotionProps } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type TiltCardProps = Omit<HTMLMotionProps<"div">, "children"> & {
  children: ReactNode;
  /** Degrees at the edges. */
  tilt?: number;
  /** A soft light that follows the pointer. */
  glare?: boolean;
};

/** Leans toward the pointer. Stays flat on touch screens and under reduced motion. */
export function TiltCard({ className, tilt = 9, glare = true, children, style, ...props }: TiltCardProps) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const lit = useSpring(0, { stiffness: 200, damping: 30 });
  const soft = { stiffness: 220, damping: 22, mass: 0.6 };
  const rotateY = useSpring(useTransform(x, [0, 1], [-tilt, tilt]), soft);
  const rotateX = useSpring(useTransform(y, [0, 1], [tilt, -tilt]), soft);
  const left = useTransform(x, (v) => `${v * 100}%`);
  const top = useTransform(y, (v) => `${v * 100}%`);
  const light = useMotionTemplate`radial-gradient(22rem circle at ${left} ${top}, oklch(1 0 0 / 0.22), transparent 60%)`;
  return (
    <motion.div
      data-slot="tilt-card"
      onPointerMove={(event) => {
        if (reduce || event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        x.set((event.clientX - box.left) / box.width);
        y.set((event.clientY - box.top) / box.height);
        lit.set(1);
      }}
      onPointerLeave={() => {
        x.set(0.5);
        y.set(0.5);
        lit.set(0);
      }}
      style={{ rotateX, rotateY, transformPerspective: 900, ...style }}
      className={cn("relative overflow-hidden rounded-3xl will-change-transform", className)}
      {...props}
    >
      {children}
      {glare ? <motion.span aria-hidden style={{ background: light, opacity: lit }} className="pointer-events-none absolute inset-0 mix-blend-soft-light" /> : null}
    </motion.div>
  );
}
