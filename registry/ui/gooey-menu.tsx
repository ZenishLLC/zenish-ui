"use client";

import { PlusIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Tooltip } from "@/components/ui/tooltip";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type GooeyMenuProps = {
  items: { label: string; icon: ReactNode; onSelect: () => void }[];
  /** Names the main button. */
  label: string;
  direction?: "up" | "right";
  className?: string;
};

/** Actions pull out of one button like drops of ink, then merge back. */
export function GooeyMenu({ items, label, direction = "up", className }: GooeyMenuProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => !root.current?.contains(event.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  const place = (i: number) => {
    const far = open ? (i + 1) * 54 : 0;
    return direction === "up" ? { x: 0, y: -far } : { x: far, y: 0 };
  };
  const move = (i: number) => (reduce ? instant : { ...motionPresets.settle, stiffness: 300, damping: 22, delay: (open ? i : items.length - i) * 0.03 });
  const blob = "absolute inset-0 rounded-full bg-primary";
  return (
    <div
      ref={root}
      data-slot="gooey-menu"
      className={cn("relative size-12", className)}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        main.current?.focus();
      }}
    >
      <svg className="absolute size-0" aria-hidden>
        <filter id={id} x="-200%" y="-600%" width="800%" height="1300%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
        </filter>
      </svg>
      <div aria-hidden className="absolute inset-0" style={{ filter: reduce ? undefined : `url(#${CSS_ID(id)})` }}>
        <span className={blob} />
        {items.map((item, i) => (
          <motion.span key={item.label} className={cn(blob, "inset-0.5")} initial={false} animate={place(i)} transition={move(i)} />
        ))}
      </div>
      <button ref={main} type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className="absolute inset-0 grid cursor-default place-items-center rounded-full text-primary-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        <PlusIcon className={cn("size-5 transition-transform duration-300 ease-out", open && "rotate-45")} />
      </button>
      {items.map((item, i) => (
        <motion.div key={item.label} className="absolute inset-0.5" initial={false} animate={{ ...place(i), opacity: open ? 1 : 0 }} transition={move(i)} inert={!open}>
          <Tooltip content={item.label} side={direction === "up" ? "right" : "top"}>
            <button
              type="button"
              aria-label={item.label}
              onClick={() => {
                item.onSelect();
                setOpen(false);
                main.current?.focus();
              }}
              className="grid size-full cursor-default place-items-center rounded-full text-primary-foreground outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary-foreground [&_svg]:size-4.5"
            >
              {item.icon}
            </button>
          </Tooltip>
        </motion.div>
      ))}
    </div>
  );
}

/** React ids can hold characters that are not valid inside url(#...). */
const CSS_ID = (id: string) => id.replace(/[^\w-]/g, (char) => `\\${char}`);
