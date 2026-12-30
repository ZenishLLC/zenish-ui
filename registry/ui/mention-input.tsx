"use client";

import { useId, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { fieldFocus, fieldSurface } from "@/components/ui/input";
import { itemSurface } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

export type MentionPerson = { id: string; name: string; detail?: string; src?: string };
export type MentionInputProps = {
  people: MentionPerson[];
  value?: string;
  defaultValue?: string;
  /** Receives the text and the ids of everyone still mentioned in it. */
  onValueChange?: (text: string, mentioned: string[]) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
  "aria-label": string;
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Type @ to pick someone. Names are highlighted behind the text, so typing stays native. */
export function MentionInput({ people, value, defaultValue = "", onValueChange, placeholder, rows = 3, className, "aria-label": ariaLabel }: MentionInputProps) {
  const id = useId();
  const area = useRef<HTMLTextAreaElement>(null);
  const [inner, setInner] = useState(defaultValue);
  const [query, setQuery] = useState<{ text: string; start: number }>();
  const [active, setActive] = useState(0);
  const text = value ?? inner;
  const names = [...people].sort((a, b) => b.name.length - a.name.length);
  const pattern = names.length ? new RegExp(`(@(?:${names.map((person) => escape(person.name)).join("|")}))(?!\\p{L})`, "gu") : /(?!)/g;
  const found = query ? people.filter((person) => person.name.toLowerCase().split(" ").some((part, i, all) => part.startsWith(query.text) || all.slice(i).join(" ").startsWith(query.text))).slice(0, 5) : [];
  const change = (next: string) => {
    setInner(next);
    onValueChange?.(next, people.filter((person) => [...next.matchAll(pattern)].some((match) => match[0] === `@${person.name}`)).map((person) => person.id));
  };
  const look = (node: HTMLTextAreaElement) => {
    const before = node.value.slice(0, node.selectionStart);
    const match = /(?:^|\s)@([\p{L}\s]{0,24})$/u.exec(before);
    const next = match ? { text: match[1]!.toLowerCase(), start: before.length - match[1]!.length - 1 } : undefined;
    setQuery(next);
    if (next?.text !== query?.text) setActive(0);
  };
  const pick = (person: MentionPerson) => {
    if (!query || !area.current) return;
    const caret = query.start + person.name.length + 2;
    change(`${text.slice(0, query.start)}@${person.name} ${text.slice(area.current.selectionStart).replace(/^ /, "")}`);
    setQuery(undefined);
    requestAnimationFrame(() => {
      area.current?.focus();
      area.current?.setSelectionRange(caret, caret);
    });
  };
  const shared = "col-start-1 row-start-1 w-full rounded-lg border px-2.5 py-1.5 text-sm/5 whitespace-pre-wrap wrap-break-word pointer-coarse:text-base";
  const open = found.length > 0;
  return (
    <div data-slot="mention-input" className={cn("relative w-full", className)}>
      <div className={cn("grid rounded-lg", ...fieldSurface, "border-0")}>
        <div aria-hidden className={cn(shared, "border-transparent text-transparent")} style={{ minHeight: rows * 20 + 14 }}>
          {text.split(pattern).map((part, i) => (i % 2 ? <mark key={i} className="rounded-[4px] bg-brand/15 text-transparent shadow-[0_0_0_1px_color-mix(in_oklab,var(--brand)_15%,transparent)]">{part}</mark> : part))}{" "}
        </div>
        <textarea
          ref={area}
          role="combobox"
          aria-label={ariaLabel}
          aria-expanded={open}
          aria-controls={open ? `${id}list` : undefined}
          aria-activedescendant={open ? `${id}${active}` : undefined}
          aria-autocomplete="list"
          placeholder={placeholder}
          value={text}
          onChange={(event) => {
            change(event.target.value);
            look(event.target);
          }}
          onSelect={(event) => look(event.currentTarget)}
          onBlur={() => setQuery(undefined)}
          onKeyDown={(event) => {
            if (!open || event.nativeEvent.isComposing) return;
            if (event.key === "ArrowDown") setActive((active + 1) % found.length);
            else if (event.key === "ArrowUp") setActive((active - 1 + found.length) % found.length);
            else if (event.key === "Enter" || event.key === "Tab") pick(found[active]!);
            else if (event.key === "Escape") setQuery(undefined);
            else return;
            event.preventDefault();
          }}
          className={cn(shared, fieldFocus, "resize-none overflow-hidden border-input bg-transparent placeholder:text-muted-foreground/75")}
        />
      </div>
      {open ? (
        <ul id={`${id}list`} role="listbox" aria-label="People" className="absolute inset-x-0 top-full z-20 mt-1.5 max-w-72 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg transition-[opacity,translate] duration-150 starting:-translate-y-1 starting:opacity-0">
          {found.map((person, i) => (
            <li key={person.id} id={`${id}${i}`} role="option" aria-selected={i === active} onPointerDown={(event) => event.preventDefault()} onPointerEnter={() => setActive(i)} onClick={() => pick(person)} className={cn(itemSurface, i === active && "bg-accent")}>
              <Avatar name={person.name} src={person.src} size="sm" />
              <span className="min-w-0 flex-1 truncate">{person.name}</span>
              {person.detail ? <span className="truncate text-xs text-muted-foreground">{person.detail}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
