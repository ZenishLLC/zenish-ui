"use client";
import { useState } from "react";
export function useAgentValue<T>(value: T | undefined, initial: T, onValueChange?: (next: T) => void) {
  const [local, setLocal] = useState(initial);
  return [
    value === undefined ? local : value,
    (next: T) => {
      if (value === undefined) setLocal(() => next);
      onValueChange?.(next);
    },
  ] as const;
}
