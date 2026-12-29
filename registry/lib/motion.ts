import type { Transition } from "motion/react";

/** Springs and tweens shared by every animated component. Pick by feel, not by number. */
export const motionPresets = {
  /** Small controls: thumbs, checks, icon swaps. */
  snap: { type: "spring", stiffness: 560, damping: 36, mass: 0.7 },
  /** Layout moves: tab pills, list reorders, resizing cards. */
  glide: { type: "spring", stiffness: 380, damping: 36, mass: 0.9 },
  /** Playful arrivals: reactions, badges, celebration. */
  bounce: { type: "spring", stiffness: 420, damping: 18, mass: 0.7 },
  /** Large surfaces: sheets, morphing panels. */
  settle: { type: "spring", stiffness: 260, damping: 32, mass: 1 },
  /** Opacity and blur, where a spring would only add noise. */
  fade: { duration: 0.18, ease: [0.22, 1, 0.36, 1] },
} as const satisfies Record<string, Transition>;

/** Swaps any preset for an instant change. Pair with `useReducedMotion()`. */
export const instant: Transition = { duration: 0 };
