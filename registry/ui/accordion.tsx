"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ChevronDownIcon } from "lucide-react";
import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "lines" | "cards";
const VariantContext = createContext<Variant>("lines");

export function Accordion({ className, variant = "lines", ...props }: ComponentProps<typeof AccordionPrimitive.Root> & { variant?: Variant }) {
  return (
    <VariantContext value={variant}>
      <AccordionPrimitive.Root data-slot="accordion" className={cn("flex w-full flex-col", variant === "cards" && "gap-1.5", className)} {...props} />
    </VariantContext>
  );
}

export type AccordionItemProps = Omit<ComponentProps<typeof AccordionPrimitive.Item>, "title"> & { title: ReactNode; icon?: ReactNode };

export function AccordionItem({ className, title, icon, children, ...props }: AccordionItemProps) {
  const cards = useContext(VariantContext) === "cards";
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn(cards ? "rounded-xl border border-border bg-card shadow-xs" : "border-b border-border last:border-b-0", className)}
      {...props}
    >
      <AccordionPrimitive.Header>
        <AccordionPrimitive.Trigger
          className={cn(
            "group/trigger flex w-full cursor-default items-center gap-2.5 py-3 text-start text-sm font-medium outline-none focus-visible:outline-2 focus-visible:outline-ring data-disabled:opacity-50",
            cards ? "rounded-xl px-3.5 focus-visible:-outline-offset-2" : "rounded-sm focus-visible:outline-offset-2",
          )}
        >
          {icon ? <span className="flex text-muted-foreground [&_svg]:size-4">{icon}</span> : null}
          <span className="flex-1 text-balance">{title}</span>
          <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground transition-transform duration-250 ease-out group-data-panel-open/trigger:rotate-180" />
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Panel className="h-(--accordion-panel-height) overflow-hidden text-sm text-muted-foreground transition-[height,opacity] duration-250 ease-out data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0">
        <div className={cn("pb-3.5 text-pretty", cards && "px-3.5")}>{children}</div>
      </AccordionPrimitive.Panel>
    </AccordionPrimitive.Item>
  );
}
