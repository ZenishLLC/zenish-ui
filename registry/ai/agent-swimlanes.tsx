"use client";
import type { ComponentProps } from "react";
import { TraceWaterfall } from "@/components/ai/trace-waterfall";
export type AgentSwimlanesProps = Omit<ComponentProps<"div">, keyof AgentSwimlanesData> & AgentSwimlanesData;
type AgentSwimlanesData = {
  spans: { id: string; label: string; start: number; duration: number; agent: string }[];
  unit?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
};
export function AgentSwimlanes({ spans, className, ...props }: AgentSwimlanesProps) {
  return (
    <TraceWaterfall
      data-slot="agent-swimlanes"
      className={className}
      layout="lanes"
      spans={spans.map((s) => ({ ...s, lane: s.agent }))}
      {...props}
    />
  );
}
