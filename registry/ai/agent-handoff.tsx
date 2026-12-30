"use client";
import { type ComponentProps } from "react";
import { ArrowRightIcon } from "lucide-react";
import { AgentAvatar } from "@/components/ai/agent-avatar";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type AgentHandoffProps = Omit<ComponentProps<"div">, keyof AgentHandoffData> & AgentHandoffData;
type AgentHandoffData = { from: string; to: string; summary: string };
export function AgentHandoff({ from, to, summary, className, ...props }: AgentHandoffProps) {
  return (
    <Card
      data-slot="agent-handoff"
      className={cn("w-full max-w-md min-w-0 text-sm wrap-anywhere", className)}
      {...props}
    >
      <div className="flex items-center gap-2 p-(--pad) font-medium">
        <AgentAvatar aria-hidden name={from} />
        {from}
        <span className="relative mx-1 min-w-5 grow border-t border-foreground/25">
          <ArrowRightIcon className="absolute end-0 top-0 size-4 -translate-y-1/2 bg-card rtl:-scale-x-100" />
        </span>
        <span className="sr-only">hands off to</span>
        <AgentAvatar aria-hidden name={to} />
        {to}
      </div>
      <p className="border-t px-(--pad) py-4 text-pretty leading-6">{summary}</p>
    </Card>
  );
}
