"use client";
import { type ComponentProps } from "react";
import { CheckIcon } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type AgentProgressProps = Omit<ComponentProps<"div">, keyof AgentProgressData> & AgentProgressData;
type AgentProgressData = { stages: string[]; completed: number; elapsed?: string };
export function AgentProgress({ stages, completed, elapsed, className, ...props }: AgentProgressProps) {
  return (
    <Card data-slot="agent-progress" className={cn("w-full max-w-md p-(--pad) text-sm tabular-nums", className)} {...props}>
      <div className="flex items-center gap-2 font-medium">
        {completed >= stages.length ? <CheckIcon className="size-4" /> : <Spinner />}
        {stages[completed] ?? "Complete"}
        <span className="ms-auto text-[13px] text-muted-foreground">{elapsed}</span>
      </div>
      <div className="my-4 flex gap-1" aria-hidden>
        {stages.map((s, i) => (
          <div
            key={s}
            className={cn(
              "h-1.5 flex-1 rounded-full",
              i < completed ? "bg-primary" : i === completed ? "bg-brand/50" : "bg-foreground/10",
            )}
          />
        ))}
      </div>
      <p role="status" className="text-[13px] text-muted-foreground">
        {completed} of {stages.length} stages complete
      </p>
    </Card>
  );
}
