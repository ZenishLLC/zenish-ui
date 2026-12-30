"use client";
import { type ComponentProps } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ConfidenceMeterProps = Omit<ComponentProps<"div">, keyof ConfidenceMeterData> & ConfidenceMeterData;
type ConfidenceMeterData = { score: number; reason: string };
export function ConfidenceMeter({ score, reason, className, ...props }: ConfidenceMeterProps) {
  const percent = Math.round(Math.max(0, Math.min(score, 1)) * 100);
  return (
    <Card data-slot="confidence-meter" className={cn("w-full max-w-md min-w-0 p-(--pad) text-sm tabular-nums wrap-anywhere", className)} {...props}>
      <div className="flex justify-between font-medium">
        Confidence<span className="tabular-nums">{percent}%</span>
      </div>
      <div aria-hidden className="my-4 flex gap-0.5">
        {Array.from({ length: 40 }, (_, i) => (
          <span
            key={i}
            className={cn("h-4 flex-1 rounded-xs", i < Math.round(percent * 0.4) ? "bg-control" : "bg-foreground/10")}
          />
        ))}
      </div>
      <p className="text-[13px] text-pretty text-muted-foreground">{reason}</p>
    </Card>
  );
}
