"use client";

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { ChevronDownIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type CollapsibleProps = Omit<ComponentProps<typeof CollapsiblePrimitive.Root>, "title"> & { title: ReactNode; /** Shown at the end of the row. */ trailing?: ReactNode };

/** One section that opens and closes. For a set of them use `accordion`. */
export function Collapsible({ className, title, trailing, children, ...props }: CollapsibleProps) {
  return (
    <CollapsiblePrimitive.Root data-slot="collapsible" className={cn("w-full", className)} {...props}>
      <CollapsiblePrimitive.Trigger className="group/fold flex min-h-9 w-full cursor-default items-center gap-2 rounded-lg px-2 text-start text-sm font-medium outline-none hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-disabled:opacity-50">
        <ChevronDownIcon className="size-4 shrink-0 -rotate-90 text-muted-foreground transition-transform duration-250 ease-out group-data-panel-open/fold:rotate-0 rtl:rotate-90 rtl:group-data-panel-open/fold:rotate-0" />
        <span className="min-w-0 flex-1 truncate">{title}</span>
        {trailing ? <span className="text-[13px] font-normal text-muted-foreground tabular-nums">{trailing}</span> : null}
      </CollapsiblePrimitive.Trigger>
      <CollapsiblePrimitive.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-250 ease-out data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0">
        <div className="ps-8 pe-2 pt-1 pb-3">{children}</div>
      </CollapsiblePrimitive.Panel>
    </CollapsiblePrimitive.Root>
  );
}
