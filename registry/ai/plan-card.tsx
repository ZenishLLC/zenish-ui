"use client";
import { type ComponentProps } from "react";
import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PlanCardProps = Omit<ComponentProps<"div">, keyof PlanCardData> & PlanCardData;
type PlanCardData = { goal: string; steps: string[]; onStart: () => void; onRevise: () => void };
export function PlanCard({ goal, steps, onStart, onRevise, className, ...props }: PlanCardProps) {
  return (
    <div
      data-slot="plan-card"
      className={cn(
        "w-full max-w-sm min-w-0 rounded-2xl border bg-card p-4 text-sm shadow-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <h3 className="font-medium">{goal}</h3>
      <ol className="my-4 grid gap-2.5">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-2.5 text-[13px]">
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-tray text-xs tabular-nums">
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
      <div className="flex justify-end gap-2 border-t pt-3">
        <Button variant="ghost" onClick={onRevise}>
          Revise
        </Button>
        <Button onClick={onStart}>
          Start plan <ArrowRightIcon />
        </Button>
      </div>
    </div>
  );
}
