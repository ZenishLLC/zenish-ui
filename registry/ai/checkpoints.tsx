"use client";
import { type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type CheckpointsProps = Omit<ComponentProps<"div">, keyof CheckpointsData> & CheckpointsData;
type CheckpointsData = {
  items: { id: string; label: string; time: string }[];
  current: string;
  onRestore: (id: string) => void;
};
export function Checkpoints({ items, current, onRestore, className, ...props }: CheckpointsProps) {
  return (
    <Card data-slot="checkpoints" className={cn("w-full max-w-md divide-y text-sm wrap-anywhere", className)} {...props}>
      {items.map((i) => (
        <div key={i.id} className="flex items-center gap-3 px-(--pad) py-3.5">
          <div className="grow font-medium">
            {i.label}
            <p className="text-[13px] font-normal text-muted-foreground">{i.time}</p>
          </div>
          {current === i.id ? (
            <Badge tone="success" dot>Current</Badge>
          ) : (
            <Button size="sm" variant="outline" onClick={() => onRestore(i.id)}>
              Restore
            </Button>
          )}
        </div>
      ))}
    </Card>
  );
}
