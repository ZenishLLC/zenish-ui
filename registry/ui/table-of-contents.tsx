"use client";

import { useEffect, useState, type RefObject } from "react";
import { cn } from "@/lib/utils";

export type TocItem = { id: string; label: string; /** 0 is a main section. */ level?: number };
export type TableOfContentsProps = {
  items: TocItem[];
  /** The scrolling element. Defaults to the page. */
  container?: RefObject<HTMLElement | null>;
  title?: string;
  className?: string;
};

/** Marks the section being read. Each id must match a heading on the page. */
export function TableOfContents({ items, container, title = "On this page", className }: TableOfContentsProps) {
  const [active, setActive] = useState<string | undefined>(items[0]?.id);
  useEffect(() => {
    const root = container?.current ?? null;
    const target: HTMLElement | Window = root ?? window;
    const read = () => {
      const top = (root?.getBoundingClientRect().top ?? 0) + 96;
      const seen = items.filter((item) => (document.getElementById(item.id)?.getBoundingClientRect().top ?? Infinity) <= top);
      const page = root ?? document.documentElement;
      const atEnd = page.scrollHeight > page.clientHeight && page.scrollTop + page.clientHeight >= page.scrollHeight - 4;
      setActive((atEnd ? items.at(-1) : (seen.at(-1) ?? items[0]))?.id);
    };
    read();
    target.addEventListener("scroll", read, { passive: true });
    return () => target.removeEventListener("scroll", read);
  }, [items, container]);
  const at = items.findIndex((item) => item.id === active);
  return (
    <nav data-slot="table-of-contents" aria-label={title} className={cn("text-[13px]", className)}>
      <p className="mb-2 font-medium">{title}</p>
      <ul className="relative border-s border-border">
        <span aria-hidden className="absolute -start-px top-0 h-7 w-px bg-foreground transition-transform duration-300 ease-out" style={{ transform: `translateY(${Math.max(0, at) * 28}px)` }} />
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={item.id === active ? "location" : undefined}
              className={cn("flex h-7 items-center rounded-e-md transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", item.id === active ? "text-foreground" : "text-muted-foreground")}
              style={{ paddingInlineStart: 12 + (item.level ?? 0) * 12 }}
            >
              <span className="truncate">{item.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
