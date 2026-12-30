"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type DockItem = { label: string; icon: ReactNode; onSelect?: () => void; href?: string; active?: boolean };
export type DockProps = { items: (DockItem | "separator")[]; className?: string; "aria-label"?: string };

/** Icons swell under the pointer and settle when it leaves. Touch and reduced motion get a plain bar. */
export function Dock({ items, className, "aria-label": ariaLabel = "Dock" }: DockProps) {
  const pointer = useMotionValue(Infinity);
  return (
    <TooltipProvider>
      <div
        role="toolbar"
        aria-label={ariaLabel}
        data-slot="dock"
        onPointerMove={(event) => event.pointerType === "mouse" && pointer.set(event.clientX)}
        onPointerLeave={() => pointer.set(Infinity)}
        className={cn("flex h-14 w-fit max-w-full items-end gap-1.5 [scrollbar-width:none] max-sm:overflow-x-auto rounded-3xl border border-border bg-card/80 px-2 pb-2 shadow-lg backdrop-blur-xl", className)}
      >
        {items.map((item, i) => (item === "separator" ? <span key={i} aria-hidden className="mx-0.5 mb-1.5 h-7 w-px bg-border" /> : <Icon key={item.label} item={item} pointer={pointer} />))}
      </div>
    </TooltipProvider>
  );
}

function Icon({ item, pointer }: { item: DockItem; pointer: MotionValue<number> }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const target = useTransform(pointer, (x) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box || reduce || !Number.isFinite(x)) return 40;
    const near = Math.max(0, 1 - Math.abs(x - box.left - box.width / 2) / 110);
    return 40 + 22 * near * near * (3 - 2 * near);
  });
  const size = useSpring(target, { stiffness: 420, damping: 30, mass: 0.4 });
  const Tag = item.href ? "a" : "button";
  return (
    <motion.span ref={ref} style={{ width: size, height: size }} className="relative block shrink-0">
      <Tooltip content={item.label} sideOffset={10} delay={80}>
        <Tag
          {...(item.href ? { href: item.href, "aria-current": item.active ? ("page" as const) : undefined } : { type: "button" as const })}
          aria-label={item.label}
          onClick={item.onSelect}
          className="grid size-full cursor-default place-items-center rounded-[30%] bg-foreground/[0.06] text-foreground/75 transition-[background-color,color,translate] duration-200 ease-out outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:-translate-y-1.5 [&_svg]:size-[46%]"
        >
          {item.icon}
        </Tag>
      </Tooltip>
      {item.active ? <span aria-hidden className="absolute -bottom-1.5 start-1/2 size-1 -translate-x-1/2 rounded-full bg-foreground/60" /> : null}
    </motion.span>
  );
}
