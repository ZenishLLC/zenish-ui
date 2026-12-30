"use client";
import { type ComponentProps } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type AgentStatusProps = Omit<ComponentProps<"span">, keyof AgentStatusData> & AgentStatusData;
type AgentStatusData = { state: "idle" | "working" | "blocked" | "failed" | "done" | "sleeping" };
export function AgentStatus({ state, className, ...props }: AgentStatusProps) {
  const tone = (
    {
      idle: "neutral",
      working: "brand",
      blocked: "warning",
      failed: "destructive",
      done: "success",
      sleeping: "neutral",
    } as const
  )[state];
  return (
    <span data-slot="agent-status" className={cn("inline-flex capitalize", className)} {...props}>
      <Badge className="text-foreground" tone={tone} dot={state === "working" ? "pulse" : true}>
        {state}
      </Badge>
    </span>
  );
}
