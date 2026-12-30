"use client";
import { type ComponentProps } from "react";
import { AgentAvatar } from "@/components/ai/agent-avatar";
import { useAgentValue } from "@/hooks/use-agent-value";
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
    <div data-slot="agent-graph" className={cn("w-full max-w-sm text-xs", className)} {...props}>
      <div className="relative mx-9 my-8 h-40">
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
                className={a === current || b === current ? "stroke-brand" : "stroke-foreground/25"}
                strokeDasharray="4 3"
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
            className="absolute grid w-18 -translate-x-1/2 -translate-y-1/2 justify-items-center rounded-xl border bg-card p-1 shadow-sm hover:border-brand aria-pressed:ring-2 aria-pressed:ring-brand"
          >
            <AgentAvatar name={n.name} className="size-7" />
            <span className="max-w-full truncate">{n.name}</span>
          </button>
        ))}
      </div>
      <p role="status" className="pt-3 text-center">
        {current} delegates to{" "}
        {edges
          .filter(([a]) => a === current)
          .map(([, b]) => b)
          .join(", ") || "no other workers"}
      </p>
    </div>
  );
}
