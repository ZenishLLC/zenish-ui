"use client";
import { type ComponentProps } from "react";
import { CircleCheckIcon, CircleXIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type EvalResultsProps = Omit<ComponentProps<"div">, keyof EvalResultsData> & EvalResultsData;
type EvalResultsData = { cases: { label: string; score: number; threshold: number }[] };
export function EvalResults({ cases, className, ...props }: EvalResultsProps) {
  return (
    <div
      data-slot="eval-results"
      className={cn(
        "w-full max-w-sm min-w-0 rounded-2xl border bg-card p-4 text-sm shadow-sm wrap-anywhere tabular-nums",
        className,
      )}
      {...props}
    >
      <h3 className="mb-3 font-medium">
        {cases.filter((c) => c.score >= c.threshold).length} of {cases.length} checks passed
      </h3>
      {cases.map((c) => (
        <div key={c.label} className="flex items-center gap-2 border-t py-2.5 text-[13px]">
          {c.score >= c.threshold ? (
            <CircleCheckIcon aria-label="Passed" className="size-4 text-success" />
          ) : (
            <CircleXIcon aria-label="Failed" className="size-4 text-destructive" />
          )}
          {c.label}
          <span className="ms-auto font-medium">{c.score}%</span>
          <span className="text-xs text-muted-foreground">≥ {c.threshold}%</span>
        </div>
      ))}
    </div>
  );
}
