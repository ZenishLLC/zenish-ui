"use client";
import { type ComponentProps } from "react";
import { GitMergeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type MergeQueueProps = Omit<ComponentProps<"div">, keyof MergeQueueData> & MergeQueueData;
type MergeQueueData = {
  items: { branch: string; state: "ready" | "checking" | "blocked" }[];
  onMerge: (branch: string) => void;
};
export function MergeQueue({ items, onMerge, className, ...props }: MergeQueueProps) {
  return (
    <div data-slot="merge-queue" className={cn("w-full max-w-sm min-w-0 text-sm wrap-anywhere", className)} {...props}>
      {!items.length && <p>Queue empty</p>}
      {items.map((item, i) => (
        <div key={item.branch} className="flex items-center gap-2 border-b py-3 last:border-0">
          <span className="w-5 text-xs text-muted-foreground tabular-nums">{i + 1}</span>
          <span className="grow truncate font-mono text-xs">{item.branch}</span>
          {i === 0 && item.state === "ready" ? (
            <Button size="sm" onClick={() => onMerge(item.branch)}>
              <GitMergeIcon />
              Merge
            </Button>
          ) : (
            <Badge>{item.state}</Badge>
          )}
        </div>
      ))}
    </div>
  );
}
