"use client";

import { cloneElement, useState, type ReactElement, type ReactNode } from "react";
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
  const [inner, setInner] = useState(defaultValue ?? items[0]?.id);
  const active = value ?? inner;
  const at = items.findIndex((item) => item.id === active);
  return (
    <nav data-slot="bottom-nav" aria-label="Main" className={cn("flex w-fit max-w-full justify-center rounded-full border border-border bg-card/85 p-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-lg backdrop-blur-xl", className)}>
      <div className="relative flex min-w-0 gap-1">
        {/* Closed items are 2.75rem wide, so both edges are known without measuring. Moving the edges, not scaling, keeps the ends round. */}
        {at >= 0 ? <span aria-hidden data-slot="bottom-nav-pill" style={{ insetInlineStart: `${at * 3}rem`, insetInlineEnd: `${(items.length - 1 - at) * 3}rem` }} className="absolute inset-y-0 rounded-full bg-primary transition-[inset-inline-start,inset-inline-end] duration-300 ease-out" /> : null}
        {items.map((item) => {
          const on = item.id === active;
          const body = (
            <>
              <span className="relative grid size-5 shrink-0 place-items-center [&_svg]:size-5">
                {item.icon}
                {item.badge ? <span className={cn("absolute -end-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-medium text-destructive-foreground tabular-nums ring-2 transition-shadow duration-200", on ? "ring-primary" : "ring-card")}>{item.badge > 99 ? "99+" : item.badge}</span> : null}
              </span>
              <span className={cn("grid overflow-hidden transition-[grid-template-columns,opacity] duration-300 ease-out", on ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0")}>
                <span className="min-w-0 overflow-hidden">
                  <span className={cn("block pe-1 text-[13px] font-medium whitespace-nowrap", item.badge ? "ps-3.5" : "ps-2")}>{item.label}</span>
                </span>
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
            className: cn("relative flex h-11 min-w-11 cursor-default items-center justify-center rounded-full px-3 transition-colors duration-200 outline-none focus-visible:outline-2 focus-visible:outline-ring", on ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"),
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
      </div>
    </nav>
  );
}
