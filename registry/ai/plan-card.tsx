"use client";
import { type ComponentProps } from "react";
import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type PlanCardProps = Omit<ComponentProps<"div">, keyof PlanCardData> & PlanCardData;
type PlanCardData = { goal: string; steps: string[]; onStart: () => void; onRevise: () => void };
export function PlanCard({ goal, steps, onStart, onRevise, className, ...props }: PlanCardProps) {
  return (
    <Card
      data-slot="plan-card"
      className={cn(
        "w-full max-w-md p-(--pad) text-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <h3 className="font-medium">{goal}</h3>
      <ol className="mt-4 grid divide-y border-t">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-3 py-3">
            <span className="grid size-5 shrink-0 place-items-center text-muted-foreground text-[13px] tabular-nums">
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
          Start plan <ArrowRightIcon className="rtl:rotate-180" />
        </Button>
      </div>
    </Card>
  );
}
