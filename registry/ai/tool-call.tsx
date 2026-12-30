"use client";
import { type ComponentProps, type ReactNode } from "react";
import { ChevronDownIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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
    <Card
      data-slot="tool-call"
      className={cn(
        "w-full max-w-md min-w-0 text-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <Collapsible.Root open={value} defaultOpen={defaultValue} onOpenChange={onValueChange}>
        <Collapsible.Trigger className="group flex w-full items-center gap-2 rounded-2xl px-(--pad) py-4 text-start hover:bg-accent">
          <span className="grow font-medium">{name}</span>
          {duration && <span className="text-xs text-muted-foreground tabular-nums">{duration}</span>}
          <Badge
            dot
            className="capitalize"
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
        <Collapsible.Panel className="space-y-2 border-t p-(--pad)">
          <h4 className="text-xs text-muted-foreground">Input</h4>
          <div className="mb-4 font-mono text-[13px] whitespace-pre-wrap">{input}</div>
          {output != null && (
            <>
              <h4 className="text-xs text-muted-foreground">Output</h4>
              <div className="whitespace-pre-wrap">{output}</div>
            </>
          )}
        </Collapsible.Panel>
      </Collapsible.Root>
    </Card>
  );
}
