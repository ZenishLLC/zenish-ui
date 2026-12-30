"use client";
import { type ComponentProps } from "react";
import { ArrowRightIcon } from "lucide-react";
import { AgentAvatar } from "@/components/ai/agent-avatar";
import { cn } from "@/lib/utils";

export type AgentHandoffProps = Omit<ComponentProps<"div">, keyof AgentHandoffData> & AgentHandoffData;
type AgentHandoffData = { from: string; to: string; summary: string };
export function AgentHandoff({ from, to, summary, className, ...props }: AgentHandoffProps) {
  return (
    <div
      data-slot="agent-handoff"
      className={cn("w-full max-w-sm min-w-0 text-sm wrap-anywhere", className)}
      {...props}
    >
      <div className="flex items-center gap-2 font-medium">
        <AgentAvatar name={from} />
        {from}
        <span className="relative mx-1 grow border-t border-dashed border-foreground/30">
          <ArrowRightIcon className="absolute end-0 top-0 size-4 -translate-y-1/2 bg-background rtl:-scale-x-100" />
        </span>
        <span className="sr-only">hands off to</span>
        <AgentAvatar name={to} />
        {to}
      </div>
      <p className="mt-3 rounded-xl bg-foreground/5 px-3 py-2.5 text-[13px]">{summary}</p>
    </div>
  );
}
