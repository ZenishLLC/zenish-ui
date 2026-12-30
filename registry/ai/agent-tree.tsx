"use client";
import { type ComponentProps } from "react";
import { ChevronRightIcon } from "lucide-react";
import { AgentAvatar } from "@/components/ai/agent-avatar";
import { AgentStatus } from "@/components/ai/agent-status";
import { cn } from "@/lib/utils";
import { Collapsible } from "@base-ui/react/collapsible";
type AgentNode = { name: string; state: ComponentProps<typeof AgentStatus>["state"]; children?: AgentNode[] };
export type AgentTreeProps = Omit<ComponentProps<"ul">, keyof AgentTreeData> & AgentTreeData;
type AgentTreeData = { nodes: AgentNode[] };
export function AgentTree({ nodes, className, ...props }: AgentTreeProps) {
  return (
    <ul data-slot="agent-tree" className={cn("w-full max-w-md divide-y rounded-2xl border bg-card px-(--pad) py-1 text-sm wrap-anywhere shadow-xs [--pad:1.25rem]", className)} {...props}>
      {nodes.map((n) => (
        <li key={n.name}>
          <Collapsible.Root defaultOpen>
            <div className="flex items-center min-h-12 gap-2 py-2 font-medium">
              {n.children?.length ? (
                <Collapsible.Trigger className="group flex min-w-0 items-center gap-2 rounded-md py-1 hover:bg-accent">
                  <ChevronRightIcon className="size-3.5 transition-transform rtl:-scale-x-100 group-aria-expanded:rotate-90" />
                  {n.name}
                </Collapsible.Trigger>
              ) : (
                <span className="flex items-center gap-2">
                  <AgentAvatar aria-hidden name={n.name} className="size-7" />
                  {n.name}
                </span>
              )}
              <AgentStatus className="ms-auto w-20" state={n.state} />
            </div>
            {n.children?.length ? (
              <Collapsible.Panel className="ms-1.5 border-s ps-4">
                <AgentTree nodes={n.children} className="rounded-none border-0 bg-transparent p-0 shadow-none" />
              </Collapsible.Panel>
            ) : null}
          </Collapsible.Root>
        </li>
      ))}
    </ul>
  );
}
