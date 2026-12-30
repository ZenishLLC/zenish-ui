"use client";
import { type ComponentProps } from "react";
import { ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type DecisionInboxProps = Omit<ComponentProps<"div">, keyof DecisionInboxData> & DecisionInboxData;
type DecisionInboxData = {
  items: { id: string; request: string; actor: string; age: string }[];
  onReview: (id: string) => void;
};
export function DecisionInbox({ items, onReview, className, ...props }: DecisionInboxProps) {
  return (
    <Card data-slot="decision-inbox" className={cn("w-full max-w-md divide-y text-sm wrap-anywhere", className)} {...props}>
      <h3 className="px-(--pad) py-4 font-medium">
        Waiting for your review
      </h3>
      {items.map((i) => (
        <Button
          variant="ghost"
          key={i.id}
          onClick={() => onReview(i.id)}
          className="h-auto w-full justify-start gap-3 rounded-none px-(--pad) py-3.5 text-start whitespace-normal last:rounded-b-2xl focus-visible:-outline-offset-2"
        >
          <span className="grow">
            {i.request}
            <span className="mt-0.5 block text-[13px] font-normal text-muted-foreground">
              {i.actor}
            </span>
          </span>
          <span className="text-[13px] font-normal text-muted-foreground tabular-nums">{i.age}</span>
          <ChevronRightIcon aria-hidden className="text-muted-foreground rtl:rotate-180" />
        </Button>
      ))}
      {!items.length && <p className="px-(--pad) py-4 text-muted-foreground">No pending decisions</p>}
    </Card>
  );
}
