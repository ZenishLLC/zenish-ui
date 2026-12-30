---
title: Animation
description: Shared springs, and what happens when someone asks for less movement.
section: Customize
order: 5
---

Motion explains a change: where a card went, which tab is active, that a copy worked. It should never slow someone down.

## Presets

Animated items share five presets, picked by feel. Change one in `lib/motion.ts` and every item that uses it follows.

| Preset | Use it for |
| --- | --- |
| `snap` | Small controls: thumbs, checks, icon swaps |
| `glide` | Layout moves: tab pills, reordered lists |
| `bounce` | Playful arrivals: reactions, badges |
| `settle` | Large surfaces: sheets, morphing panels |
| `fade` | Opacity and blur |

```tsx
"use client";

import { motion, useReducedMotion } from "motion/react";
import { instant, motionPresets } from "@/lib/motion";

export function Row({ name }: { name: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.li layout transition={reduce ? instant : motionPresets.glide}>
      {name}
    </motion.li>
  );
}
```

`lib/motion.ts` arrives with the first item that uses it.

[Sortable list](https://zenishllc.github.io/zenish-ui/components/sortable-list/ "demo")

## Less movement

When someone turns on reduced motion in their system settings, movement becomes instant and loops stop. Nothing is lost, because the end state is always the same.

## Keeping it fast

Hovers and simple transitions use plain CSS. Motion is only loaded by items that need springs, gestures or layout changes.
