"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type CarouselProps = {
  children: ReactNode;
  /** Slide width as a CSS length. */
  slideWidth?: string;
  gap?: number;
  className?: string;
  "aria-label": string;
};

/** Native scroll snapping, so touch, trackpads and momentum behave as people expect. */
export function Carousel({ children, slideWidth = "100%", gap = 12, className, "aria-label": ariaLabel }: CarouselProps) {
  const slides = Children.toArray(children);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [edge, setEdge] = useState({ start: true, end: false });
  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const read = () => {
      const x = Math.abs(node.scrollLeft);
      const step = (node.firstElementChild?.clientWidth ?? 1) + gap;
      const room = node.scrollWidth - node.clientWidth;
      setEdge({ start: x < 4, end: x > room - 4 });
      setActive(x > room - 4 && room > 4 ? slides.length - 1 : Math.min(slides.length - 1, Math.round(x / step)));
    };
    read();
    node.addEventListener("scroll", read, { passive: true });
    const observer = new ResizeObserver(read);
    observer.observe(node);
    return () => {
      node.removeEventListener("scroll", read);
      observer.disconnect();
    };
  }, [gap, slides.length]);
  const go = (index: number) => {
    const node = track.current;
    const slide = node?.children[Math.max(0, Math.min(slides.length - 1, index))] as HTMLElement | undefined;
    if (!node || !slide) return;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollTo({ left: slide.offsetLeft - (node.children[0] as HTMLElement).offsetLeft, behavior: smooth ? "smooth" : "auto" });
  };
  return (
    <section data-slot="carousel" aria-roledescription="carousel" aria-label={ariaLabel} className={cn("relative w-full min-w-0", className)}>
      <div ref={track} tabIndex={0} className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-2xl outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" style={{ gap }}>
        {slides.map((slide, i) => (
          <div key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} className="shrink-0 snap-start" style={{ width: slideWidth }}>
            {slide}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center">
          {slides.map((_, i) => (
            <button key={i} type="button" aria-label={`Go to slide ${i + 1}`} aria-current={i === active} onClick={() => go(i)} className="group/dot grid h-6 cursor-default place-items-center px-[3px] outline-none focus-visible:outline-2 focus-visible:outline-ring">
              <span className={cn("h-1.5 rounded-full transition-[width,background-color] duration-300 ease-out", i === active ? "w-5 bg-foreground" : "w-1.5 bg-foreground/22 group-hover/dot:bg-foreground/40")} />
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          <Button variant="outline" size="icon-sm" shape="pill" aria-label="Previous slide" disabled={edge.start} onClick={() => go(active - 1)}>
            <ChevronLeftIcon className="rtl:-scale-x-100" />
          </Button>
          <Button variant="outline" size="icon-sm" shape="pill" aria-label="Next slide" disabled={edge.end} onClick={() => go(active + 1)}>
            <ChevronRightIcon className="rtl:-scale-x-100" />
          </Button>
        </div>
      </div>
    </section>
  );
}
