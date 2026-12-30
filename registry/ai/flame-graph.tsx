"use client";
import type { ComponentProps } from "react";
import { TraceWaterfall } from "@/components/ai/trace-waterfall";
export type FlameGraphProps = Omit<ComponentProps<"div">, keyof FlameGraphData> & FlameGraphData;
type FlameGraphData = {
  spans: { id: string; label: string; start: number; duration: number; depth: number }[];
  unit?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
};
export function FlameGraph({ spans, className, ...props }: FlameGraphProps) {
  return (
    <TraceWaterfall
      data-slot="flame-graph"
      className={className}
      layout="stack"
      spans={[...spans].sort((a, b) => a.depth - b.depth).map((s) => ({ ...s, lane: String(s.depth) }))}
      {...props}
    />
  );
}
