"use client";

import { Popover } from "@base-ui/react/popover";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { popupSurface } from "@/components/ui/menu";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type TourStep = { /** CSS selector of the element to point at. */ target: string; title: string; text: ReactNode; side?: "top" | "right" | "bottom" | "left" };
export type TourProps = { steps: TourStep[]; open: boolean; /** `finished` is false when someone skips. */ onClose: (finished: boolean) => void; doneLabel?: string };

/** Dims the page around one element at a time. Keep it under five steps. */
export function Tour({ steps, open, onClose, doneLabel = "Done" }: TourProps) {
  const [at, setAt] = useState(0);
  const [box, setBox] = useState<DOMRect>();
  const reduce = useReducedMotion();
  const step = steps[at];
  useEffect(() => {
    if (open) setAt(0);
  }, [open]);
  useEffect(() => {
    if (!open || !step) return;
    const node = document.querySelector(step.target);
    if (!node) return;
    node.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
    const read = () => setBox(node.getBoundingClientRect());
    read();
    window.addEventListener("scroll", read, true);
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read, true);
      window.removeEventListener("resize", read);
    };
  }, [open, step, reduce]);
  if (!open || !step || !box) return null;
  const last = at === steps.length - 1;
  return (
    <Popover.Root open modal onOpenChange={(next) => !next && onClose(false)}>
      <Popover.Portal>
        <motion.div
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, left: box.left - 6, top: box.top - 6, width: box.width + 12, height: box.height + 12 }}
          transition={reduce ? instant : motionPresets.glide}
          className="pointer-events-none fixed z-60 rounded-xl shadow-[0_0_0_2px_var(--brand),0_0_0_200vmax_rgb(0_0_0/0.45)]"
        />
        <Popover.Positioner anchor={() => document.querySelector(step.target)} side={step.side ?? "bottom"} sideOffset={16} collisionPadding={12} className="z-70 transition-[top,left,transform] duration-300 ease-out">
          <Popover.Popup data-slot="tour" className={cn(popupSurface, "w-72 rounded-2xl p-4")}>
            <Popover.Title className="font-medium">{step.title}</Popover.Title>
            <Popover.Description render={<div />} className="mt-1 text-[13px] text-pretty text-muted-foreground">{step.text}</Popover.Description>
            <div className="mt-4 flex items-center gap-2">
              <span className="me-auto text-xs text-muted-foreground tabular-nums">{at + 1} of {steps.length}</span>
              {last ? null : <Button size="sm" variant="ghost" onClick={() => onClose(false)}>Skip</Button>}
              <Button size="sm" onClick={() => (last ? onClose(true) : setAt(at + 1))}>{last ? doneLabel : "Next"}</Button>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
