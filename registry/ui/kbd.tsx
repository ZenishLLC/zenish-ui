import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const spoken: Record<string, string> = { "⌘": "Command", "⇧": "Shift", "⌥": "Option", "⌃": "Control", "↵": "Enter", "⌫": "Backspace", "↑": "Up", "↓": "Down", "←": "Left", "→": "Right" };

export type KbdProps = Omit<ComponentProps<"span">, "children"> & {
  /** Keys in press order: `["⌘", "K"]`. */
  keys: string | string[];
  size?: "sm" | "md";
};

export function Kbd({ className, keys, size = "sm", ...props }: KbdProps) {
  const list = Array.isArray(keys) ? keys : [keys];
  return (
    <span data-slot="kbd" className={cn("inline-flex items-center gap-0.5 align-middle", className)} {...props}>
      {list.map((key) => (
        <kbd
          key={key}
          aria-label={spoken[key]}
          className={cn(
            "grid place-items-center border border-border bg-card font-sans font-medium text-muted-foreground shadow-[inset_0_-1px_0_var(--border)]",
            size === "sm" ? "h-[18px] min-w-[18px] rounded-[5px] px-1 text-[11px]" : "h-6 min-w-6 rounded-[7px] px-1.5 text-xs",
          )}
        >
          {key}
        </kbd>
      ))}
    </span>
  );
}
