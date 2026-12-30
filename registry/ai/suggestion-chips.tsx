"use client";
import { type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type SuggestionChipsProps = Omit<ComponentProps<"div">, keyof SuggestionChipsData> & SuggestionChipsData;
type SuggestionChipsData = { items: { label: string; icon?: ReactNode }[]; onPick: (label: string) => void };
export function SuggestionChips({ items, onPick, className, ...props }: SuggestionChipsProps) {
  return (
    <div data-slot="suggestion-chips" className={cn("flex flex-wrap gap-2", className)} {...props}>
      {items.map((item) => (
        <Button
          className="h-auto max-w-full py-1.5 whitespace-normal"
          key={item.label}
          variant="outline"
          shape="pill"
          size="sm"
          onClick={() => onPick(item.label)}
        >
          {item.icon}
          {item.label}
        </Button>
      ))}
    </div>
  );
}
