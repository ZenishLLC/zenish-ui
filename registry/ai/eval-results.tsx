"use client";
import { type ComponentProps } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type EvalResultsProps = Omit<ComponentProps<"div">, keyof EvalResultsData> & EvalResultsData;
type EvalResultsData = { cases: { label: string; score: number; threshold: number }[] };
export function EvalResults({ cases, className, ...props }: EvalResultsProps) {
  return (
    <Card
      data-slot="eval-results"
      className={cn(
        "w-full max-w-md min-w-0 p-(--pad) text-sm tabular-nums wrap-anywhere",
        className,
      )}
      {...props}
    >
      <h3 className="mb-3 font-medium">
        {cases.filter((c) => c.score >= c.threshold).length} of {cases.length} checks passed
      </h3>
      {cases.map((c) => (
        <div key={c.label} className="flex items-center gap-2 border-t py-3.5 last:pb-0 text-[13px]">
          <Badge className="shrink whitespace-normal text-[13px]" dot tone={c.score >= c.threshold ? "success" : "destructive"}>
            <span className="sr-only">{c.score >= c.threshold ? "Passed" : "Failed"}</span>
            {c.label}
          </Badge>
          <span className="ms-auto font-medium">{c.score}%</span>
          <span className="min-w-16 text-end text-xs text-muted-foreground">≥ {c.threshold}%</span>
        </div>
      ))}
    </Card>
  );
}
