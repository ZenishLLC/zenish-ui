"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ExpandableTextProps = { children: ReactNode; /** Lines shown while folded. */ lines?: number; moreLabel?: string; lessLabel?: string; className?: string };

/** Folds long text and glides open. The button appears only when something is hidden. */
export function ExpandableText({ children, lines = 3, moreLabel = "Read more", lessLabel = "Show less", className }: ExpandableTextProps) {
  const id = useId();
  const text = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [height, setHeight] = useState<{ full: number; short: number }>();
  useEffect(() => {
    const node = text.current;
    if (!node) return;
    const read = () => setHeight({ full: node.scrollHeight, short: parseFloat(getComputedStyle(node).lineHeight) * lines });
    read();
    const observer = new ResizeObserver(read);
    observer.observe(node);
    return () => observer.disconnect();
  }, [lines]);
  const long = !!height && height.full > height.short + 4;
  return (
    <div data-slot="expandable-text" className={className}>
      <div
        id={id}
        className={cn("overflow-hidden transition-[max-height] duration-400 ease-out", long && !open && "[mask-image:linear-gradient(black_40%,transparent)]")}
        style={{ maxHeight: !height ? `${lines}lh` : open || !long ? height.full : height.short }}
      >
        <div ref={text} inert={false}>{children}</div>
      </div>
      {long ? (
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="mt-1.5 cursor-default rounded-sm text-[13px] font-medium text-brand underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          {open ? lessLabel : moreLabel}
        </button>
      ) : null}
    </div>
  );
}
