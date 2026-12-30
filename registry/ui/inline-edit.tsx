"use client";

import { PencilIcon } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type InlineEditProps = {
  value?: string;
  defaultValue?: string;
  /** Called on Enter or blur when the text changed. */
  onSave?: (value: string) => void;
  /** Shown while empty. */
  placeholder?: string;
  className?: string;
  /** Names the field, such as "Project title". */
  "aria-label": string;
};

/** Text that turns into a field in place. Type styles come from `className`, so nothing jumps. */
export function InlineEdit({ value, defaultValue = "", onSave, placeholder = "Untitled", className, "aria-label": ariaLabel }: InlineEditProps) {
  const [inner, setInner] = useState(defaultValue);
  const [draft, setDraft] = useState<string>();
  const button = useRef<HTMLButtonElement>(null);
  const text = value ?? inner;
  const close = (save: boolean, refocus = false) => {
    const next = draft?.trim();
    if (save && next && next !== text) {
      setInner(next);
      onSave?.(next);
    }
    setDraft(undefined);
    if (refocus) requestAnimationFrame(() => button.current?.focus());
  };
  const shape = "-mx-1.5 min-w-0 max-w-full rounded-md px-1.5 py-0.5";
  if (draft !== undefined) {
    return (
      <input
        data-slot="inline-edit"
        ref={(node) => {
          if (node && document.activeElement !== node) {
            node.focus();
            node.select();
          }
        }}
        aria-label={ariaLabel}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => close(true)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Enter") close(true, true);
          if (event.key === "Escape") close(false, true);
        }}
        className={cn(shape, "field-sizing-content bg-card shadow-[0_0_0_1px_var(--ring),0_0_0_4px_color-mix(in_oklab,var(--ring)_20%,transparent)] outline-none", className)}
      />
    );
  }
  return (
    <button
      ref={button}
      type="button"
      data-slot="inline-edit"
      aria-label={`${ariaLabel}: ${text || placeholder}. Edit`}
      onClick={() => setDraft(text)}
      className={cn(shape, "group/edit inline-flex cursor-text items-center gap-1.5 text-start transition-colors outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring", className)}
    >
      <span className={cn("truncate", !text && "text-muted-foreground")}>{text || placeholder}</span>
      <PencilIcon className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/edit:opacity-100 group-focus-visible/edit:opacity-100 pointer-coarse:opacity-100" />
    </button>
  );
}
