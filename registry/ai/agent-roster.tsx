"use client";
import { type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { AgentAvatar } from "@/components/ai/agent-avatar";
import { AgentStatus } from "@/components/ai/agent-status";
import { useAgentValue } from "@/hooks/use-agent-value";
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
    <div data-slot="agent-roster" className={cn("grid w-full max-w-sm grid-cols-1 gap-1", className)} {...props}>
      {agents.map((a) => (
        <Button
          key={a.name}
          aria-pressed={current === a.name}
          variant={current === a.name ? "secondary" : "ghost"}
          className="h-auto w-full gap-3 py-2 text-start"
          onClick={() => set(a.name)}
        >
          <AgentAvatar name={a.name} />
          <span className="min-w-0 grow truncate">
            {a.name}
            <span className="block truncate text-xs font-normal text-muted-foreground">{a.task}</span>
          </span>
          <AgentStatus state={a.state} />
        </Button>
      ))}
    </div>
  );
}
