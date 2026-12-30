"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type CopyButtonProps = Omit<ButtonProps, "children" | "value"> & {
  value: string;
  /** Visible text. Leave out for an icon button. */
  label?: string;
};

export function CopyButton({ value, label, className, variant = "ghost", size, onClick, ...props }: CopyButtonProps) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copied = state === "copied";
  const swap = "col-start-1 row-start-1 transition-[opacity,scale,filter] duration-200 ease-out";
  const said = copied ? "Copied" : state === "failed" ? "Could not copy" : (label ?? "Copy");
  return (
    <Button
      data-slot="copy-button"
      variant={variant}
      size={size ?? (label ? "md" : "icon-sm")}
      aria-label={label ? undefined : said}
      className={cn(!label && "text-muted-foreground", className)}
      onClick={async (event) => {
        onClick?.(event);
        clearTimeout(timer.current);
        try {
          await navigator.clipboard.writeText(value);
          setState("copied");
        } catch {
          setState("failed");
        }
        timer.current = setTimeout(() => setState("idle"), 1600);
      }}
      {...props}
    >
      <span className="grid" aria-hidden>
        <CopyIcon className={cn(swap, copied && "scale-50 opacity-0 blur-[2px]")} />
        <CheckIcon className={cn(swap, "text-success", !copied && "scale-50 opacity-0 blur-[2px]")} />
      </span>
      {label ? (
        <span className="grid text-start">
          <span className="invisible col-start-1 row-start-1" aria-hidden>
            {label}
          </span>
          <span className="col-start-1 row-start-1">{said}</span>
        </span>
      ) : null}
      <span className="sr-only" role="status">
        {state === "idle" ? "" : said}
      </span>
    </Button>
  );
}
