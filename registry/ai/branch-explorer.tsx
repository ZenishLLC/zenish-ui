"use client";
import { type ComponentProps } from "react";
import { CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAgentValue } from "@/hooks/use-agent-value";
import { Card } from "@/components/ui/card";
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
    <Card data-slot="branch-explorer" className={cn("w-full max-w-md divide-y text-sm wrap-anywhere", className)} {...props}>
      {branches.map((b) => (
        <Button
          key={b.name}
          aria-pressed={branch === b.name}
          variant="ghost"
          className="h-auto w-full justify-start gap-3 rounded-none px-(--pad) py-3.5 text-start first:rounded-t-2xl last:rounded-b-2xl aria-pressed:bg-foreground/5 focus-visible:-outline-offset-2"
          onClick={() => set(b.name)}
        >
          <CheckIcon aria-hidden className={branch !== b.name ? "invisible" : undefined} />
          <span className="min-w-0 grow truncate font-mono text-[13px]">
            {b.name}
            <span className="mt-0.5 block truncate font-sans font-normal text-muted-foreground">{b.summary}</span>
          </span>
          <span className="grid grid-cols-[repeat(2,minmax(1.5rem,auto))] gap-3 text-end text-[13px] font-normal text-muted-foreground tabular-nums">
            <span>{b.ahead}↑<span className="sr-only"> ahead</span></span>
            <span>{b.behind}↓<span className="sr-only"> behind</span></span>
          </span>
        </Button>
      ))}
    </Card>
  );
}
