"use client";

import { ContextMenu } from "@base-ui/react/context-menu";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type RadialMenuItem = { label: string; icon: ReactNode; onSelect: () => void };
export type RadialMenuProps = { children: ReactNode; /** Three to eight items. */ items: RadialMenuItem[]; className?: string };

/** Right-click, or press and hold on touch. Every action is the same short move away. */
export function RadialMenu({ children, items, className }: RadialMenuProps) {
  const [at, setAt] = useState<string>();
  const slice = 360 / items.length;
  const wedge = (i: number) => {
    const point = (radius: number, degrees: number) => {
      const angle = ((degrees - 90) * Math.PI) / 180;
      return `${(100 + radius * Math.cos(angle)).toFixed(2)} ${(100 + radius * Math.sin(angle)).toFixed(2)}`;
    };
    const from = i * slice - slice / 2 + 1.2;
    const to = i * slice + slice / 2 - 1.2;
    return `M${point(96, from)}A96 96 0 0 1 ${point(96, to)}L${point(38, to - 1.6)}A38 38 0 0 0 ${point(38, from + 1.6)}Z`;
  };
  return (
    <ContextMenu.Root onOpenChange={(open) => !open && setAt(undefined)}>
      <ContextMenu.Trigger data-slot="radial-menu" className={cn("select-none [-webkit-touch-callout:none]", className)}>
        {children}
      </ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Positioner align="center" side="bottom" sideOffset={-100} collisionPadding={8} className="z-50 outline-none">
          <ContextMenu.Popup className="relative size-50 rounded-full outline-none transition-[opacity,scale,rotate] duration-250 ease-out data-ending-style:scale-80 data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-60 data-starting-style:-rotate-20 data-starting-style:opacity-0">
            <svg viewBox="0 0 200 200" className="absolute inset-0 overflow-visible drop-shadow-lg" aria-hidden>
              <circle cx="100" cy="100" r="66" fill="none" strokeWidth="64" className="stroke-popover" />
              {items.map((item, i) => (
                <path key={item.label} d={wedge(i)} strokeWidth="4" strokeLinejoin="round" className={cn("transition-colors duration-150", at === item.label ? "fill-brand stroke-brand" : "fill-popover stroke-popover")} />
              ))}
            </svg>
            {items.map((item, i) => {
              const angle = ((i * slice - 90) * Math.PI) / 180;
              return (
                <ContextMenu.Item
                  key={item.label}
                  aria-label={item.label}
                  onClick={item.onSelect}
                  onFocus={() => setAt(item.label)}
                  onPointerEnter={() => setAt(item.label)}
                  className={cn("absolute grid size-11 -translate-1/2 cursor-default place-items-center rounded-full outline-none transition-colors [&_svg]:size-5", at === item.label ? "text-brand-foreground" : "text-foreground/80")}
                  style={{ left: `${(50 + 33.5 * Math.cos(angle)).toFixed(2)}%`, top: `${(50 + 33.5 * Math.sin(angle)).toFixed(2)}%` }}
                >
                  {item.icon}
                </ContextMenu.Item>
              );
            })}
            <span aria-hidden className="pointer-events-none absolute inset-0 m-auto grid size-17 place-items-center rounded-full bg-popover px-1.5 text-center text-xs/3.5 font-medium text-popover-foreground shadow-sm">
              {at ?? "Choose"}
            </span>
          </ContextMenu.Popup>
        </ContextMenu.Positioner>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
}
