"use client";
import { type ComponentProps } from "react";
import { AgentAvatar } from "@/components/ai/agent-avatar";
import { useAgentValue } from "@/hooks/use-agent-value";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type AgentGraphProps = Omit<ComponentProps<"div">, keyof AgentGraphData> & AgentGraphData;
type AgentGraphData = {
  nodes: { name: string; x: number; y: number }[];
  edges: [string, string][];
  value?: string;
  defaultValue?: string;
  onValueChange?: (name: string) => void;
};
export function AgentGraph({
  nodes,
  edges,
  value,
  defaultValue = nodes[0]?.name ?? "",
  onValueChange,
  className,
  ...props
}: AgentGraphProps) {
  const [current, set] = useAgentValue(value, defaultValue, onValueChange);
  const lookup = new Map(nodes.map((n) => [n.name, n]));
  return (
    <Card data-slot="agent-graph" className={cn("w-full max-w-md text-[13px]", className)} {...props}>
      <div className="relative mx-16 my-12 h-44">
        <svg aria-hidden className="absolute size-full overflow-visible">
          {edges.map(([a, b], i) => {
            const from = lookup.get(a),
              to = lookup.get(b);
            return from && to ? (
              <line
                key={i}
                x1={from.x + "%"}
                y1={from.y + "%"}
                x2={to.x + "%"}
                y2={to.y + "%"}
                className={a === current || b === current ? "stroke-brand" : "stroke-foreground/20"}
                strokeWidth="1.5"
              />
            ) : null;
          })}
        </svg>
        {nodes.map((n) => (
          <button
            type="button"
            key={n.name}
            aria-pressed={n.name === current}
            onClick={() => set(n.name)}
            style={{ left: n.x + "%", top: n.y + "%" }}
            className="absolute flex w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-2 rounded-full bg-tray p-2 font-medium hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <AgentAvatar aria-hidden name={n.name} className="size-6" />
            <span className="max-w-full truncate">{n.name}</span>
          </button>
        ))}
      </div>
      <p role="status" className="border-t px-(--pad) py-4 text-center">
        {current} delegates to{" "}
        {edges
          .filter(([a]) => a === current)
          .map(([, b]) => b)
          .join(" and ") || "no other workers"}
      </p>
    </Card>
  );
}
