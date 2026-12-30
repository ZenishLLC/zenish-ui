"use client";
import { type ComponentProps } from "react";
import { ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type DecisionInboxProps = Omit<ComponentProps<"div">, keyof DecisionInboxData> & DecisionInboxData;
type DecisionInboxData = {
  items: { id: string; request: string; actor: string; age: string }[];
  onReview: (id: string) => void;
};
export function DecisionInbox({ items, onReview, className, ...props }: DecisionInboxProps) {
  return (
    <div data-slot="decision-inbox" className={cn("w-full max-w-xs text-sm", className)} {...props}>
      <h3 className="mb-2 flex items-center gap-2 font-medium">
        Waiting for you <Badge>{items.length}</Badge>
      </h3>
      {items.map((i) => (
        <Button
          variant="ghost"
          key={i.id}
          onClick={() => onReview(i.id)}
          className="h-auto w-full justify-start gap-3 px-2 py-2 text-start whitespace-normal"
        >
          <span className="size-1.5 shrink-0 rounded-full bg-brand" />
          <span className="grow">
            {i.request}
            <span className="block text-xs font-normal text-muted-foreground">
              {i.actor} · {i.age}
            </span>
          </span>
          <ChevronRightIcon />
        </Button>
      ))}
      {!items.length && <p>No pending decisions</p>}
    </div>
  );
}
