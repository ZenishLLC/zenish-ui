"use client";
import { type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { AgentAvatar } from "@/components/ai/agent-avatar";
import { AgentStatus } from "@/components/ai/agent-status";
import { useAgentValue } from "@/hooks/use-agent-value";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type AgentRosterProps = Omit<ComponentProps<"div">, keyof AgentRosterData> & AgentRosterData;
type AgentRosterData = {
  agents: { name: string; task: string; state: ComponentProps<typeof AgentStatus>["state"] }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
};
export function AgentRoster({
  agents,
  value,
  defaultValue = "",
  onValueChange,
  className,
  ...props
}: AgentRosterProps) {
  const [current, set] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <Card data-slot="agent-roster" className={cn("w-full max-w-md divide-y text-sm wrap-anywhere", className)} {...props}>
      {agents.map((a) => (
        <Button
          key={a.name}
          aria-pressed={current === a.name}
          variant="ghost"
          className="h-auto w-full gap-3 rounded-none px-(--pad) py-3.5 text-start first:rounded-t-2xl last:rounded-b-2xl aria-pressed:bg-foreground/5 focus-visible:-outline-offset-2"
          onClick={() => set(a.name)}
        >
          <AgentAvatar aria-hidden name={a.name} state={a.state === "sleeping" ? "sleeping" : "idle"} />
          <span className="min-w-0 grow truncate">
            {a.name}
            <span className="mt-0.5 block truncate text-[13px] font-normal text-muted-foreground">{a.task}</span>
          </span>
          <AgentStatus className="w-18" state={a.state} />
        </Button>
      ))}
    </Card>
  );
}
