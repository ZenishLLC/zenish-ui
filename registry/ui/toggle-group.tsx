"use client";

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const toggle =
  "inline-flex h-8 min-w-8 cursor-default items-center justify-center gap-1.5 rounded-lg px-2 text-[13px] font-medium text-muted-foreground transition-[background-color,color,scale] duration-150 ease-out outline-none select-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring active:scale-96 data-disabled:pointer-events-none data-disabled:opacity-45 data-pressed:bg-foreground/9 data-pressed:text-foreground [&_svg]:size-4";

/** One on or off button, such as Bold. */
export function Toggle({ className, ...props }: ComponentProps<typeof TogglePrimitive>) {
  return <TogglePrimitive data-slot="toggle" className={cn(toggle, className)} {...props} />;
}

/** Set `multiple` to let several stay on. */
export function ToggleGroup({ className, ...props }: ComponentProps<typeof ToggleGroupPrimitive>) {
  return <ToggleGroupPrimitive data-slot="toggle-group" className={cn("inline-flex w-fit items-center gap-0.5 rounded-xl border border-border bg-card p-0.5 shadow-xs", className)} {...props} />;
}
