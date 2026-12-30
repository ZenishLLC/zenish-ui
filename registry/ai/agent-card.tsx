"use client";
import { type ComponentProps } from "react";
import { AgentAvatar } from "@/components/ai/agent-avatar";
import { AgentStatus } from "@/components/ai/agent-status";
import { Card } from "@/components/ui/card";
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
    <Card
      data-slot="agent-card"
      className={cn(
        "w-full max-w-md min-w-0 p-(--pad) text-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-3">
        <AgentAvatar aria-hidden name={name} state={state === "sleeping" ? state : "idle"} />
        <h3 className="grow font-medium">{name}</h3>
        <AgentStatus state={state} />
      </div>
      <p className="my-4">{task}</p>
      <dl className="flex flex-wrap gap-4 border-t pt-4">
        {metrics.map((m) => (
          <div key={m.label} className="flex-1 basis-16">
            <dt className="text-xs text-muted-foreground">{m.label}</dt>
            <dd className="mt-1 text-lg font-medium tracking-tight tabular-nums">{m.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
