"use client";
import { type ComponentProps } from "react";
import { GitBranchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type BranchExplorerProps = Omit<ComponentProps<"div">, keyof BranchExplorerData> & BranchExplorerData;
type BranchExplorerData = {
  branches: { name: string; summary: string; ahead: number; behind: number }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (name: string) => void;
};
export function BranchExplorer({
  branches,
  value,
  defaultValue = branches[0]?.name ?? "",
  onValueChange,
  className,
  ...props
}: BranchExplorerProps) {
  const [branch, set] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <div data-slot="branch-explorer" className={cn("w-full max-w-sm", className)} {...props}>
      {branches.map((b) => (
        <Button
          key={b.name}
          aria-pressed={branch === b.name}
          variant={branch === b.name ? "secondary" : "ghost"}
          className="h-auto w-full justify-start gap-2 py-2 text-start"
          onClick={() => set(b.name)}
        >
          <GitBranchIcon />
          <span className="min-w-0 grow truncate font-mono text-xs">
            {b.name}
            <span className="mt-1 block truncate font-sans font-normal">{b.summary}</span>
          </span>
          <span className="text-xs tabular-nums">
            {b.ahead}↑ {b.behind}↓
          </span>
        </Button>
      ))}
    </div>
  );
}
