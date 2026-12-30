"use client";
import { type ComponentProps, type ReactNode } from "react";
import { TerminalIcon, ChevronDownIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Collapsible } from "@base-ui/react/collapsible";
export type ToolCallProps = Omit<ComponentProps<"div">, keyof ToolCallData> & ToolCallData;
type ToolCallData = {
  name: string;
  state: "pending" | "running" | "done" | "failed";
  input: ReactNode;
  output?: ReactNode;
  duration?: string;
  value?: boolean;
  defaultValue?: boolean;
  onValueChange?: (open: boolean) => void;
};
export function ToolCall({
  name,
  state,
  input,
  output,
  duration,
  value,
  defaultValue,
  onValueChange,
  className,
  ...props
}: ToolCallProps) {
  return (
    <div
      data-slot="tool-call"
      className={cn(
        "w-full max-w-sm min-w-0 rounded-2xl border bg-card text-[13px] shadow-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <Collapsible.Root open={value} defaultOpen={defaultValue} onOpenChange={onValueChange}>
        <Collapsible.Trigger className="group flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-start hover:bg-accent">
          <TerminalIcon className="size-4 shrink-0" />
          <span className="grow font-medium">{name}</span>
          {duration && <span className="text-xs text-muted-foreground tabular-nums">{duration}</span>}
          <Badge
            size="sm"
            tone={
              state === "failed"
                ? "destructive"
                : state === "done"
                  ? "success"
                  : state === "running"
                    ? "brand"
                    : "neutral"
            }
          >
            {state}
          </Badge>
          <ChevronDownIcon className="size-3.5 transition-transform group-aria-expanded:rotate-180" />
        </Collapsible.Trigger>
        <Collapsible.Panel className="space-y-2 border-t p-3">
          <h4 className="text-xs text-muted-foreground">Input</h4>
          <div className="rounded-lg bg-tray p-2 font-mono text-xs whitespace-pre-wrap">{input}</div>
          {output != null && (
            <>
              <h4 className="text-xs text-muted-foreground">Output</h4>
              <div className="whitespace-pre-wrap">{output}</div>
            </>
          )}
        </Collapsible.Panel>
      </Collapsible.Root>
    </div>
  );
}
