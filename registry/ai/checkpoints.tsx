"use client";
import { type ComponentProps } from "react";
import { HistoryIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type CheckpointsProps = Omit<ComponentProps<"div">, keyof CheckpointsData> & CheckpointsData;
type CheckpointsData = {
  items: { id: string; label: string; time: string }[];
  current: string;
  onRestore: (id: string) => void;
};
export function Checkpoints({ items, current, onRestore, className, ...props }: CheckpointsProps) {
  return (
    <div data-slot="checkpoints" className={cn("w-full max-w-sm min-w-0 text-sm wrap-anywhere", className)} {...props}>
      {items.map((i) => (
        <div key={i.id} className="flex items-center gap-3 border-b py-3 last:border-0">
          <HistoryIcon className="size-4 shrink-0 text-muted-foreground" />
          <div className="grow">
            {i.label}
            <p className="text-xs text-muted-foreground">{i.time}</p>
          </div>
          {current === i.id ? (
            <Badge>Current</Badge>
          ) : (
            <Button size="sm" variant="outline" onClick={() => onRestore(i.id)}>
              Restore
            </Button>
          )}
        </div>
      ))}
    </div>
  );
}
