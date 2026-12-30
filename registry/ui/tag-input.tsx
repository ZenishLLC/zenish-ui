"use client";

import { XIcon } from "lucide-react";
import { useRef, useState } from "react";
import { fieldSurface } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type TagInputProps = {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (tags: string[]) => void;
  placeholder?: string;
  /** Return a message to refuse a tag. */
  validate?: (tag: string) => string | undefined;
  max?: number;
  id?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
};

/** Enter, comma or a pasted list adds tags. Backspace on an empty field removes the last one. */
export function TagInput({ value, defaultValue = [], onValueChange, placeholder = "Add a tag", validate, max = Infinity, id, disabled, className, "aria-label": ariaLabel }: TagInputProps) {
  const [inner, setInner] = useState(defaultValue);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string>();
  const input = useRef<HTMLInputElement>(null);
  const tags = value ?? inner;
  const commit = (next: string[]) => {
    setInner(next);
    onValueChange?.(next);
  };
  const add = (text: string) => {
    const next = [...tags];
    for (const tag of text.split(/[,\n]/).map((part) => part.trim()).filter(Boolean)) {
      const problem = next.length >= max ? `You can add up to ${max}.` : next.some((t) => t.toLowerCase() === tag.toLowerCase()) ? `${tag} is already here.` : validate?.(tag);
      if (problem) {
        setError(problem);
        setDraft(tag);
        if (next.length !== tags.length) commit(next);
        return;
      }
      next.push(tag);
    }
    setDraft("");
    setError(undefined);
    if (next.length !== tags.length) commit(next);
  };
  return (
    <div data-slot="tag-input" className={cn("w-full", className)}>
      <div
        onClick={() => input.current?.focus()}
        className={cn(...fieldSurface, "flex min-h-8 cursor-text flex-wrap items-center gap-1 rounded-lg p-[3px] has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/20", error && "border-destructive", disabled && "pointer-events-none opacity-50")}
      >
        {tags.map((tag) => (
          <span key={tag} className="flex h-6 max-w-full items-center gap-0.5 rounded-[6px] bg-foreground/7 ps-2 pe-0.5 text-[13px] transition-[opacity,scale] duration-200 ease-out starting:scale-80 starting:opacity-0">
            <span className="truncate">{tag}</span>
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => commit(tags.filter((t) => t !== tag))}
              className="grid size-5 cursor-default place-items-center rounded-[5px] text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <XIcon className="size-3" />
            </button>
          </span>
        ))}
        <input
          ref={input}
          id={id}
          value={draft}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-invalid={error ? true : undefined}
          placeholder={tags.length ? "" : placeholder}
          onChange={(event) => {
            setError(undefined);
            if (/[,\n]/.test(event.target.value)) add(event.target.value);
            else setDraft(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Enter" && draft.trim()) {
              event.preventDefault();
              add(draft);
            }
            if (event.key === "Backspace" && !draft && tags.length) commit(tags.slice(0, -1));
          }}
          onBlur={() => draft.trim() && add(draft)}
          className="h-6 min-w-8 flex-1 bg-transparent px-1.5 text-sm outline-none placeholder:text-muted-foreground/75 pointer-coarse:text-base"
        />
      </div>
      <p role="status" className={cn("text-xs text-destructive", error && "mt-1.5")}>
        {error}
      </p>
    </div>
  );
}
