"use client";

import type { ComponentProps, PointerEvent } from "react";
import { cn } from "@/lib/utils";

/** The border and fill light up near the pointer. Set `group` on a parent grid to light neighbors too. */
export function SpotlightCard({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="spotlight-card"
      onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
        event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
      }}
      className={cn(
        "group/spot relative overflow-hidden rounded-2xl bg-border p-px shadow-sm",
        "before:absolute before:inset-0 before:bg-[radial-gradient(14rem_circle_at_var(--x,50%)_var(--y,0%),color-mix(in_oklab,var(--brand)_70%,transparent),transparent_70%)] before:opacity-0 before:transition-opacity before:duration-400 hover:before:opacity-100",
        className,
      )}
      {...props}
    >
      <div className="relative h-full overflow-hidden rounded-[calc(var(--radius-2xl)-1px)] bg-card">
        <span aria-hidden className="absolute inset-0 bg-[radial-gradient(18rem_circle_at_var(--x,50%)_var(--y,0%),color-mix(in_oklab,var(--brand)_9%,transparent),transparent_70%)] opacity-0 transition-opacity duration-400 group-hover/spot:opacity-100" />
        <div className="relative h-full">{children}</div>
      </div>
    </div>
  );
}
