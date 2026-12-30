"use client";

import { useEffect, useRef, useState } from "react";

export type ChartSize = {
  width: number;
  height: number;
};

/**
 * Observes a chart container's inline size while keeping SSR and the initial
 * client pass identical through a deterministic fallback width.
 */
export function useChartSize(fallbackHeight: number, fallbackWidth = 420) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<ChartSize>({ width: fallbackWidth, height: fallbackHeight });

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const update = () => {
      const rect = node.getBoundingClientRect();
      const nextWidth = Math.round(rect.width);
      if (nextWidth > 0) {
        setSize((prev) =>
          prev.width === nextWidth && prev.height === fallbackHeight
            ? prev
            : { width: nextWidth, height: fallbackHeight },
        );
      }
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [fallbackHeight]);

  return { ref, width: size.width, height: fallbackHeight };
}
