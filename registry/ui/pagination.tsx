"use client";

import { ChevronLeftIcon, ChevronRightIcon, EllipsisIcon } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PaginationProps = Omit<ComponentProps<"nav">, "onChange"> & {
  /** Number of pages. */
  count: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
};

/** Always seven slots, so the arrows never move while someone clicks through. */
function slots(page: number, count: number): (number | "start" | "end")[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "end", count];
  if (page >= count - 3) return [1, "start", count - 4, count - 3, count - 2, count - 1, count];
  return [1, "start", page - 1, page, page + 1, "end", count];
}

export function Pagination({ className, count, page: controlled, defaultPage = 1, onPageChange, ...props }: PaginationProps) {
  const [inner, setInner] = useState(defaultPage);
  const page = controlled ?? inner;
  const go = (next: number) => {
    setInner(next);
    onPageChange?.(next);
  };
  return (
    <nav data-slot="pagination" aria-label="Pages" className={cn("flex items-center gap-1", className)} {...props}>
      <Button variant="ghost" size="icon" aria-label="Previous page" disabled={page <= 1} onClick={() => go(page - 1)}>
        <ChevronLeftIcon className="rtl:-scale-x-100" />
      </Button>
      {slots(page, count).map((slot) =>
        typeof slot === "number" ? (
          <Button
            key={slot}
            variant={slot === page ? "outline" : "ghost"}
            size="icon"
            aria-label={`Page ${slot}`}
            aria-current={slot === page ? "page" : undefined}
            onClick={() => go(slot)}
            className={cn("text-[13px] tabular-nums max-sm:size-7", slot !== page && "text-muted-foreground")}
          >
            {slot}
          </Button>
        ) : (
          <span key={slot} className="grid size-8 place-items-center text-muted-foreground max-sm:size-7" aria-hidden>
            <EllipsisIcon className="size-4" />
          </span>
        ),
      )}
      <Button variant="ghost" size="icon" aria-label="Next page" disabled={page >= count} onClick={() => go(page + 1)}>
        <ChevronRightIcon className="rtl:-scale-x-100" />
      </Button>
    </nav>
  );
}
