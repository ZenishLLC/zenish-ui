"use client";
import { type ComponentProps } from "react";
import { GitMergeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type MergeQueueProps = Omit<ComponentProps<"div">, keyof MergeQueueData> & MergeQueueData;
type MergeQueueData = {
  items: { branch: string; state: "ready" | "checking" | "blocked" }[];
  onMerge: (branch: string) => void;
};
export function MergeQueue({ items, onMerge, className, ...props }: MergeQueueProps) {
  return (
    <Card data-slot="merge-queue" className={cn("w-full max-w-md divide-y text-sm wrap-anywhere", className)} {...props}>
      {!items.length && <p className="px-(--pad) py-4">Queue empty</p>}
      {items.map((item, i) => (
        <div key={item.branch} className="flex items-center min-h-15 gap-2 px-(--pad) py-3">
          <span className="w-5 text-xs text-muted-foreground tabular-nums">{i + 1}</span>
          <span className="grow truncate font-mono text-[13px]">{item.branch}</span>
          {i === 0 && item.state === "ready" ? (
            <Button size="sm" onClick={() => onMerge(item.branch)}>
              <GitMergeIcon />
              Merge
            </Button>
          ) : (
            <Badge dot tone={item.state === "ready" ? "success" : item.state === "blocked" ? "destructive" : "neutral"} className="min-w-20 capitalize">{item.state}</Badge>
          )}
        </div>
      ))}
    </Card>
  );
}
