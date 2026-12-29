"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { createContext, useContext, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

const list = cva("relative z-0 flex w-fit max-w-full items-center overflow-x-auto [scrollbar-width:none]", {
  variants: {
    variant: {
      segmented: "gap-0.5 rounded-lg bg-foreground/[0.06] p-0.5",
      underline: "gap-4 border-b border-border",
      pill: "gap-1",
    },
  },
  defaultVariants: { variant: "segmented" },
});
type Variant = NonNullable<VariantProps<typeof list>["variant"]>;
const VariantContext = createContext<Variant>("segmented");

export function Tabs({ className, ...props }: ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn("flex flex-col gap-3", className)} {...props} />;
}

const indicator: Record<Variant, string> = {
  segmented: "inset-y-0.5 rounded-md bg-card shadow-sm ring-1 ring-border dark:bg-foreground/14",
  underline: "bottom-0 h-0.5 rounded-full bg-foreground",
  pill: "inset-y-0 rounded-full bg-foreground/8",
};

export function TabsList({
  className,
  variant = "segmented",
  children,
  ...props
}: ComponentProps<typeof TabsPrimitive.List> & { variant?: Variant }) {
  return (
    <VariantContext value={variant}>
      <TabsPrimitive.List data-slot="tabs-list" className={cn(list({ variant }), className)} {...props}>
        {children}
        <TabsPrimitive.Indicator
          className={cn(
            "absolute left-0 -z-1 w-(--active-tab-width) translate-x-(--active-tab-left) transition-[translate,width] duration-300 ease-out",
            indicator[variant],
          )}
        />
      </TabsPrimitive.List>
    </VariantContext>
  );
}

const tab: Record<Variant, string> = {
  segmented: "h-7 rounded-md px-2.5",
  underline: "h-9 px-0.5",
  pill: "h-8 rounded-full px-3",
};

export function Tab({ className, ...props }: ComponentProps<typeof TabsPrimitive.Tab>) {
  const variant = useContext(VariantContext);
  return (
    <TabsPrimitive.Tab
      data-slot="tab"
      className={cn(
        "inline-flex shrink-0 cursor-default items-center justify-center gap-1.5 text-[13px] font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 select-none",
        "outline-none hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-active:text-foreground data-disabled:pointer-events-none data-disabled:opacity-45",
        "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        tab[variant],
        className,
      )}
      {...props}
    />
  );
}

export function TabsPanel({ className, ...props }: ComponentProps<typeof TabsPrimitive.Panel>) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-panel"
      className={cn("rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring", className)}
      {...props}
    />
  );
}
