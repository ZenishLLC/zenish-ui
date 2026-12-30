"use client";
import { type ComponentProps, type ReactNode, useState, useLayoutEffect, useRef } from "react";
import { ArrowDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type MessageScrollerProps = Omit<ComponentProps<"div">, keyof MessageScrollerData> & MessageScrollerData;
type MessageScrollerData = { children: ReactNode; threshold?: number };
export function MessageScroller({ children, threshold = 24, className, ...props }: MessageScrollerProps) {
  const view = useRef<HTMLDivElement>(null),
    content = useRef<HTMLDivElement>(null),
    stick = useRef(true);
  const [away, setAway] = useState(false);
  function jump() {
    stick.current = true;
    if (view.current) view.current.scrollTop = view.current.scrollHeight;
    setAway(false);
  }
  useLayoutEffect(() => {
    jump();
    const observer = new ResizeObserver(() => {
      if (stick.current) jump();
    });
    observer.observe(content.current!);
    observer.observe(view.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div data-slot="message-scroller" className={cn("relative h-60 w-full max-w-sm", className)} {...props}>
      <div
        className="h-full overflow-y-auto overscroll-contain px-2 [overflow-anchor:none]"
        role="region"
        aria-label="Conversation"
        tabIndex={0}
        ref={view}
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current = el.scrollHeight - el.clientHeight - el.scrollTop <= threshold;
          setAway(!stick.current);
        }}
      >
        <div ref={content} className="grid gap-5 py-2">
          {children}
        </div>
      </div>
      {away && (
        <Button
          className="absolute inset-x-0 bottom-3 mx-auto w-fit shadow-md"
          variant="outline"
          size="sm"
          shape="pill"
          onClick={jump}
        >
          <ArrowDownIcon />
          Jump to latest
        </Button>
      )}
    </div>
  );
}
