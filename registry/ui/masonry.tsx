"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type MasonryProps<Item> = {
  items: Item[];
  getId: (item: Item) => string;
  children: (item: Item) => ReactNode;
  /** Narrowest a column may get, in pixels. */
  columnWidth?: number;
  gap?: number;
  className?: string;
};

/** Packs uneven cards into the shortest column. Tab order follows the list, not the columns. */
export function Masonry<Item>({ items, getId, children, columnWidth = 220, gap = 12, className }: MasonryProps<Item>) {
  const box = useRef<HTMLUListElement>(null);
  const [layout, setLayout] = useState<{ height: number; width: number; spots: Map<string, [number, number]> }>();
  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const place = () => {
      const count = Math.max(1, Math.floor((node.clientWidth + gap) / (columnWidth + gap)));
      const width = (node.clientWidth - gap * (count - 1)) / count;
      const tall = Array<number>(count).fill(0);
      const spots = new Map<string, [number, number]>();
      for (const child of node.children) {
        (child as HTMLElement).style.width = `${width}px`;
        const at = tall.indexOf(Math.min(...tall));
        spots.set((child as HTMLElement).dataset.id!, [at * (width + gap), tall[at]!]);
        tall[at]! += (child as HTMLElement).offsetHeight + gap;
      }
      setLayout({ height: Math.max(0, Math.max(...tall) - gap), width, spots });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(node);
    for (const child of node.children) observer.observe(child.firstElementChild ?? child);
    return () => observer.disconnect();
  }, [items, columnWidth, gap]);
  return (
    <ul ref={box} data-slot="masonry" className={cn("relative w-full", !layout && "columns-[220px]", className)} style={layout ? { height: layout.height } : { columnGap: gap }}>
      {items.map((item) => {
        const id = getId(item);
        const spot = layout?.spots.get(id);
        return (
          <li key={id} data-id={id} className={cn(layout ? "absolute start-0 top-0 transition-[translate,opacity] duration-400 ease-out" : "break-inside-avoid pb-3", layout && !spot && "opacity-0")} style={layout ? { width: layout.width, translate: spot ? `calc(${spot[0]}px * var(--way, 1)) ${spot[1]}px` : undefined } : undefined}>
            <div>{children(item)}</div>
          </li>
        );
      })}
    </ul>
  );
}
