import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const layers = [1, 2, 4, 8, 14];
const ways = { top: "to top", bottom: "to bottom", left: "to left", right: "to right" };

/** Blur that builds up toward one edge. Place it over a scrolling area or a picture. */
export function ProgressiveBlur({ className, side = "bottom", style, ...props }: ComponentProps<"div"> & { side?: keyof typeof ways }) {
  const step = 100 / layers.length;
  return (
    <div aria-hidden data-slot="progressive-blur" className={cn("pointer-events-none absolute z-1", side === "top" || side === "bottom" ? "inset-x-0 h-1/3" : "inset-y-0 w-1/3", { top: "top-0", bottom: "bottom-0", left: "left-0", right: "right-0" }[side], className)} style={style} {...props}>
      {layers.map((blur, i) => {
        const mask = `linear-gradient(${ways[side]}, transparent ${i * step}%, black ${(i + 1) * step}%, black ${Math.min(100, (i + 2) * step)}%, ${i === layers.length - 1 ? "black" : "transparent"} ${Math.min(100, (i + 3) * step)}%)`;
        return <div key={blur} className="absolute inset-0" style={{ backdropFilter: `blur(${blur}px)`, maskImage: mask, WebkitMaskImage: mask }} />;
      })}
    </div>
  );
}
