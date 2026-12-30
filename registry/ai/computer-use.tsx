"use client";
import { type ComponentProps, type ReactNode } from "react";
import { MonitorIcon, MousePointer2Icon } from "lucide-react";
import { cn } from "@/lib/utils";

export type ComputerUseProps = Omit<ComponentProps<"div">, keyof ComputerUseData> & ComputerUseData;
type ComputerUseData = { location: string; action: string; pointer?: { x: number; y: number }; children: ReactNode };
export function ComputerUse({ location, action, pointer, children, className, ...props }: ComputerUseProps) {
  return (
    <div
      data-slot="computer-use"
      className={cn("w-full max-w-md overflow-hidden rounded-2xl border bg-card text-sm wrap-anywhere shadow-xs [--pad:1.25rem]", className)}
      {...props}
    >
      <div className="flex items-center gap-2 px-(--pad) py-3 text-[13px] text-muted-foreground">
        <MonitorIcon className="size-4" />
        {location}
      </div>
      <div className="relative overflow-hidden border-y">
        {children}
        {pointer && (
          <MousePointer2Icon
            aria-hidden
            className="pointer-events-none absolute size-6 fill-brand text-card drop-shadow-sm transition-[left,top] duration-300"
            style={{ left: pointer.x * 100 + "%", top: pointer.y * 100 + "%" }}
          />
        )}
      </div>
      <div role="status" className="flex items-center gap-2 px-(--pad) py-3 text-[13px]">
        <span className="size-1.5 rounded-full bg-brand" />
        {action}
      </div>
    </div>
  );
}
