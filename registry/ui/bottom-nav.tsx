"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, useState, type ReactElement, type ReactNode } from "react";
import { cloneElement } from "react";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type BottomNavItem = { id: string; label: string; icon: ReactNode; href?: string; /** Unread count. */ badge?: number };
export type BottomNavProps = {
  /** Three to five items. */
  items: BottomNavItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Swap in a router link: `(href) => <Link href={href} />`. */
  renderLink?: (href: string) => ReactElement<Record<string, unknown>>;
  className?: string;
};

/** Floating tab bar for phones. The active item widens to show its name. */
export function BottomNav({ items, value, defaultValue, onValueChange, renderLink, className }: BottomNavProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [inner, setInner] = useState(defaultValue ?? items[0]?.id);
  const active = value ?? inner;
  return (
    <nav data-slot="bottom-nav" aria-label="Main" className={cn("flex w-fit max-w-full gap-1 rounded-full border border-border bg-card/85 p-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-lg backdrop-blur-xl", className)}>
      {items.map((item) => {
        const on = item.id === active;
        const body = (
          <>
            {on ? <motion.span layoutId={id} transition={reduce ? instant : motionPresets.glide} style={{ borderRadius: 99 }} className="absolute inset-0 -z-1 bg-primary" /> : null}
            <span className="relative flex [&_svg]:size-5">
              {item.icon}
              {item.badge ? <span className="absolute -end-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-medium text-destructive-foreground tabular-nums ring-2 ring-card">{item.badge > 99 ? "99+" : item.badge}</span> : null}
            </span>
            <span className={cn("grid overflow-hidden transition-[grid-template-columns,opacity] duration-300 ease-out", on ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0")}>
              <span className="min-w-0 ps-2 text-[13px] font-medium whitespace-nowrap">{item.label}</span>
            </span>
          </>
        );
        const props = {
          "aria-current": on ? ("page" as const) : undefined,
          "aria-label": item.badge ? `${item.label}, ${item.badge} new` : item.label,
          onClick: () => {
            setInner(item.id);
            onValueChange?.(item.id);
          },
          className: cn("relative isolate flex h-11 min-w-11 cursor-default items-center justify-center rounded-full px-3 transition-colors duration-200 outline-none focus-visible:outline-2 focus-visible:outline-ring", on ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"),
        };
        if (item.href) {
          const link = renderLink?.(item.href) ?? <a href={item.href} />;
          return cloneElement(link as ReactElement<Record<string, unknown>>, { key: item.id, ...props }, body);
        }
        return (
          <button key={item.id} type="button" {...props}>
            {body}
          </button>
        );
      })}
    </nav>
  );
}
