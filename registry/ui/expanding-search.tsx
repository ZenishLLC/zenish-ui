"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type ExpandingSearchProps = { value?: string; onValueChange?: (value: string) => void; onSubmit?: (value: string) => void; placeholder?: string; /** Open width in pixels. */ width?: number; className?: string; "aria-label"?: string };

/** A search icon that opens into a field and folds away when left empty. */
export function ExpandingSearch({ value, onValueChange, onSubmit, placeholder = "Search", width = 240, className, "aria-label": ariaLabel = "Search" }: ExpandingSearchProps) {
  const [inner, setInner] = useState("");
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const text = value ?? inner;
  const wide = open || !!text;
  const set = (next: string) => {
    setInner(next);
    onValueChange?.(next);
  };
  return (
    <form
      role="search"
      data-slot="expanding-search"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(text);
      }}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}
      style={{ width: wide ? width : 36 }}
      className={cn("relative flex h-9 max-w-full items-center overflow-hidden rounded-full border transition-[width,background-color,border-color,box-shadow] duration-350 ease-out", wide ? "border-input bg-card shadow-xs has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/20" : "border-transparent hover:bg-accent", className)}
    >
      <button
        ref={opener}
        type="button"
        aria-label={`Open ${ariaLabel.toLowerCase()}`}
        aria-expanded={wide}
        tabIndex={wide ? -1 : 0}
        onClick={() => {
          setOpen(true);
          input.current?.focus();
        }}
        className="absolute inset-y-0 start-0 grid w-[34px] cursor-default place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <SearchIcon className="size-4 text-muted-foreground" />
      </button>
      <input
        ref={input}
        type="search"
        aria-label={ariaLabel}
        placeholder={placeholder}
        tabIndex={wide ? 0 : -1}
        value={text}
        onFocus={() => setOpen(true)}
        onChange={(event) => set(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          if (text) return set("");
          setOpen(false);
          opener.current?.focus();
        }}
        className={cn("h-full w-full min-w-0 bg-transparent ps-9 pe-8 text-sm outline-none transition-opacity duration-200 placeholder:text-muted-foreground/75 pointer-coarse:text-base [&::-webkit-search-cancel-button]:hidden", !wide && "opacity-0")}
      />
      {text ? (
        <button type="button" aria-label="Clear search" onClick={() => { set(""); input.current?.focus(); }} className="absolute end-1.5 grid size-6 cursor-default place-items-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
          <XIcon className="size-3.5" />
        </button>
      ) : null}
    </form>
  );
}
