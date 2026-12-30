import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type OrbitProps = Omit<ComponentProps<"div">, "children"> & {
  center: ReactNode;
  /** From the inside out. */
  rings: { items: ReactNode[]; /** Seconds per turn. */ duration?: number; reverse?: boolean }[];
  /** Diameter of the outer ring in pixels. */
  size?: number;
};

/** Items circle a center and stay upright. Pauses under the pointer. */
export function Orbit({ className, center, rings, size = 300, style, ...props }: OrbitProps) {
  return (
    <div data-slot="orbit" className={cn("group/orbit relative grid aspect-square max-w-full place-items-center overflow-clip [overflow-clip-margin:4px]", className)} style={{ width: size, ...style }} {...props}>
      <style href="zenish-orbit" precedence="default">{"@keyframes zenish-orbit{to{rotate:360deg}}"}</style>
      <div className="relative z-1">{center}</div>
      {rings.map((ring, r) => {
        const across = `calc(${(46 + (54 * (r + 1)) / rings.length).toFixed(2)}% - 46px)`;
        const turn = { animationDuration: `${ring.duration ?? 26 + r * 12}s`, animationDirection: ring.reverse ? "reverse" : "normal" } as CSSProperties;
        const spin = "animate-[zenish-orbit_30s_linear_infinite] group-hover/orbit:[animation-play-state:paused]";
        return (
          <div key={r} className="absolute top-1/2 left-1/2 aspect-square -translate-1/2 rounded-full border border-border" style={{ width: across }}>
            <div className={cn("absolute inset-0", spin)} style={turn}>
              {ring.items.map((item, i) => {
                const angle = (i / ring.items.length) * 2 * Math.PI + r * 0.7;
                return (
                  <div key={i} className="absolute -translate-1/2" style={{ left: `${(50 + 50 * Math.cos(angle)).toFixed(3)}%`, top: `${(50 + 50 * Math.sin(angle)).toFixed(3)}%` }}>
                    <div className={spin} style={{ ...turn, animationDirection: ring.reverse ? "normal" : "reverse" }}>
                      {item}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
