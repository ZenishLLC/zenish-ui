"use client";
import { type ComponentProps } from "react";
import { AgentAvatar } from "@/components/ai/agent-avatar";
import { AgentStatus } from "@/components/ai/agent-status";
import { cn } from "@/lib/utils";

export type AgentCardProps = Omit<ComponentProps<"div">, keyof AgentCardData> & AgentCardData;
type AgentCardData = {
  name: string;
  task: string;
  state: ComponentProps<typeof AgentStatus>["state"];
  metrics: { label: string; value: string }[];
};
export function AgentCard({ name, task, state, metrics, className, ...props }: AgentCardProps) {
  return (
    <div
      data-slot="agent-card"
      className={cn(
        "w-full max-w-sm min-w-0 rounded-2xl border bg-card p-4 text-sm shadow-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-3">
        <AgentAvatar name={name} state={state === "working" || state === "sleeping" ? state : "idle"} />
        <h3 className="grow font-medium">{name}</h3>
        <AgentStatus state={state} />
      </div>
      <p className="my-4">{task}</p>
      <dl className="flex flex-wrap gap-5 border-t pt-3">
        {metrics.map((m) => (
          <div key={m.label}>
            <dt className="text-xs text-muted-foreground">{m.label}</dt>
            <dd className="mt-1 font-medium tabular-nums">{m.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
