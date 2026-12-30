"use client";

import { XIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type StackedNotification = { id: string; title: string; text?: string; time?: string; media?: ReactNode };
export type NotificationStackProps = {
  items: StackedNotification[];
  onDismiss: (id: string) => void;
  onClear?: () => void;
  onSelect?: (id: string) => void;
  /** Names the group, such as an app or a project. */
  title: string;
  className?: string;
};

/** Rests as a pile and fans out into a list. Swipe one to the side to dismiss it. */
export function NotificationStack({ items, onDismiss, onClear, onSelect, title, className }: NotificationStackProps) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const spread = open || items.length < 2;
  const spring = reduce ? instant : motionPresets.glide;
  return (
    <section data-slot="notification-stack" aria-label={title} className={cn("w-full max-w-84", className)}>
      <div className="mb-2 flex h-7 items-center justify-between ps-1">
        <p className="text-[13px] font-medium">
          {title} <span className="font-normal text-muted-foreground tabular-nums">{items.length || ""}</span>
        </p>
        <span className={cn("flex gap-1 transition-opacity", (!open || !items.length) && "invisible opacity-0")}>
          <Button size="xs" variant="ghost" onClick={() => setOpen(false)}>Show less</Button>
          {onClear ? <Button size="xs" variant="ghost" onClick={onClear}>Clear all</Button> : null}
        </span>
      </div>
      <ul className="relative grid">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((item, i) => (
            <motion.li
              key={item.id}
              layout={!reduce}
              inert={!spread && i > 0}
              initial={{ opacity: 0, y: -24, scale: 0.94 }}
              animate={{ opacity: !spread && i > 2 ? 0 : 1, y: spread ? 0 : Math.min(i, 3) * 10, scale: spread ? 1 : 1 - Math.min(i, 3) * 0.05 }}
              exit={{ opacity: 0, x: 60 }}
              transition={spring}
              drag={spread && !reduce ? "x" : false}
              dragSnapToOrigin
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.7}
              onDragEnd={(_, info) => Math.abs(info.offset.x) > 90 && onDismiss(item.id)}
              style={{ gridRow: spread ? i + 1 : 1, gridColumn: 1, zIndex: items.length - i, marginTop: spread && i ? 8 : 0 }}
              className="group/note relative origin-bottom touch-pan-y rounded-2xl border border-border bg-popover text-popover-foreground shadow-md"
            >
              <button
                type="button"
                aria-expanded={spread ? undefined : false}
                onClick={() => (spread ? onSelect?.(item.id) : setOpen(true))}
                className="flex w-full cursor-default items-start gap-3 rounded-2xl p-3.5 pe-10 text-start outline-none focus-visible:outline-2 focus-visible:outline-ring"
              >
                {item.media ? <span className="flex shrink-0">{item.media}</span> : null}
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="truncate font-medium">{item.title}</span>
                    {item.time ? <span className="shrink-0 text-xs text-muted-foreground">{item.time}</span> : null}
                  </span>
                  {item.text ? <span className="line-clamp-2 text-[13px] text-pretty text-muted-foreground">{item.text}</span> : null}
                </span>
              </button>
              {spread ? (
                <Button size="icon-xs" variant="ghost" aria-label={`Dismiss ${item.title}`} onClick={() => onDismiss(item.id)} className="absolute end-2 top-2.5 text-muted-foreground opacity-0 group-hover/note:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100">
                  <XIcon />
                </Button>
              ) : null}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {items.length ? null : <p role="status" className="rounded-2xl border border-dashed border-foreground/20 py-6 text-center text-[13px] text-muted-foreground">You are all caught up</p>}
    </section>
  );
}
