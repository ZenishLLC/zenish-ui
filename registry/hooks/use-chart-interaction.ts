"use client";

import { useCallback, useState, type KeyboardEvent } from "react";

export type UseChartInteractionOptions = {
  count: number;
  onActiveChange?: (index: number | null) => void;
};

/** Shared pointer, keyboard and legend-hover state for accessible chart inspection. */
export function useChartInteraction({ count, onActiveChange }: UseChartInteractionOptions) {
  const [activeIndex, setActiveIndexState] = useState<number | null>(null);
  const [hoveredSeries, setHoveredSeries] = useState<string | null>(null);

  const setActiveIndex = useCallback(
    (next: number | null) => {
      const clamped = next == null || count <= 0 ? null : Math.max(0, Math.min(count - 1, next));
      setActiveIndexState(clamped);
      onActiveChange?.(clamped);
    },
    [count, onActiveChange],
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement | SVGElement>) => {
      if (count <= 0) return;
      switch (event.key) {
        case "ArrowRight":
        case "ArrowDown": {
          event.preventDefault();
          setActiveIndex(activeIndex == null ? 0 : Math.min(count - 1, activeIndex + 1));
          break;
        }
        case "ArrowLeft":
        case "ArrowUp": {
          event.preventDefault();
          setActiveIndex(activeIndex == null ? count - 1 : Math.max(0, activeIndex - 1));
          break;
        }
        case "Home": {
          event.preventDefault();
          setActiveIndex(0);
          break;
        }
        case "End": {
          event.preventDefault();
          setActiveIndex(count - 1);
          break;
        }
        case "Escape": {
          if (activeIndex != null) {
            event.preventDefault();
            setActiveIndex(null);
          }
          break;
        }
        default:
          break;
      }
    },
    [activeIndex, count, setActiveIndex],
  );

  const onFocus = useCallback(() => {
    if (count > 0 && activeIndex == null) {
      setActiveIndex(0);
    }
  }, [activeIndex, count, setActiveIndex]);

  const onBlur = useCallback(() => {
    setActiveIndex(null);
  }, [setActiveIndex]);

  return {
    activeIndex,
    setActiveIndex,
    hoveredSeries,
    setHoveredSeries,
    onKeyDown,
    onFocus,
    onBlur,
  };
}
