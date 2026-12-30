import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type MarqueeProps = Omit<ComponentProps<"div">, "children"> & {
  children: ReactNode;
  /** Seconds for one pass. */
  duration?: number;
  gap?: string;
  reverse?: boolean;
  /** Fades both ends into the page. */
  fade?: boolean;
};

/** Pauses under the pointer and on focus. Repeats are hidden from screen readers. */
export function Marquee({ className, children, duration = 32, gap = "1rem", reverse, fade = true, style, ...props }: MarqueeProps) {
  return (
    <div
      data-slot="marquee"
      style={{ "--marquee-duration": `${duration}s`, "--marquee-gap": gap, gap, ...style } as CSSProperties}
      className={cn("group/marquee flex w-full overflow-hidden", fade && "[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]", className)}
      {...props}
    >
      {[0, 1, 2].map((copy) => (
        <div
          key={copy}
          aria-hidden={copy > 0}
          inert={copy > 0}
          style={{ gap, animationDirection: reverse ? "reverse" : undefined }}
          className="flex shrink-0 animate-marquee items-center group-focus-within/marquee:[animation-play-state:paused] group-hover/marquee:[animation-play-state:paused] motion-reduce:animate-none"
        >
          {children}
        </div>
      ))}
    </div>
  );
}
