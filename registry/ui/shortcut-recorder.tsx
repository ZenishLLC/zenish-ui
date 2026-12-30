"use client";

import { XIcon } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { fieldSurface } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";

const symbols: Record<string, string> = { Meta: "⌘", Control: "⌃", Alt: "⌥", Shift: "⇧", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Enter: "↵", Backspace: "⌫", " ": "Space" };
const order = ["Control", "Alt", "Shift", "Meta"] as const;

export type ShortcutRecorderProps = {
  /** Keys in press order, such as `["Meta", "Shift", "K"]`. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (keys: string[]) => void;
  /** Return a message to refuse a shortcut, for example when it is taken. */
  validate?: (keys: string[]) => string | undefined;
  className?: string;
  "aria-label": string;
};

export function ShortcutRecorder({ value, defaultValue = [], onValueChange, validate, className, "aria-label": ariaLabel }: ShortcutRecorderProps) {
  const [inner, setInner] = useState(defaultValue);
  const [recording, setRecording] = useState(false);
  const [held, setHeld] = useState<string[]>([]);
  const [error, setError] = useState<string>();
  const keys = value ?? inner;
  const commit = (next: string[]) => {
    setInner(next);
    onValueChange?.(next);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (!recording) return;
    if (event.key === "Tab") return setRecording(false);
    event.preventDefault();
    event.stopPropagation();
    const mods: string[] = order.filter((name) => event.getModifierState(name));
    if (event.key === "Escape" && !mods.length) return setRecording(false);
    if ((order as readonly string[]).includes(event.key)) return setHeld(mods);
    // `code` gives the key itself, so Option plus K records K and not the symbol it types.
    const key = /^Key([A-Z])$/.exec(event.code)?.[1] ?? /^Digit(\d)$/.exec(event.code)?.[1] ?? (event.key.length === 1 ? event.key.toUpperCase() : event.key);
    const next = [...mods, key];
    const problem = mods.some((name) => name !== "Shift") || /^F\d+$/.test(key) ? validate?.(next) : "Add Command, Control or Option.";
    setHeld([]);
    setError(problem);
    if (problem) return;
    commit(next);
    setRecording(false);
  };
  const shown = recording ? held : keys;
  return (
    <div data-slot="shortcut-recorder" className={cn("w-full max-w-60", className)}>
      <div className={cn(...fieldSurface, "flex h-9 items-center rounded-lg pe-1", recording && "border-ring ring-3 ring-ring/20", error && "border-destructive")}>
        <button
          type="button"
          aria-label={`${ariaLabel}: ${recording ? "Press the keys" : keys.length ? keys.join(" ") : "Click to record"}`}
          onClick={() => {
            setRecording(true);
            setHeld([]);
            setError(undefined);
          }}
          onKeyDown={onKeyDown}
          onKeyUp={(event) => recording && setHeld(order.filter((name) => event.getModifierState(name)))}
          onBlur={() => setRecording(false)}
          className="flex h-full min-w-0 flex-1 cursor-default items-center rounded-lg ps-2.5 text-start text-[13px] outline-none focus-visible:outline-2 focus-visible:outline-ring"
        >
          {shown.length ? <Kbd size="md" keys={shown.map((key) => symbols[key] ?? key)} /> : <span className="text-muted-foreground">{recording ? "Press the keys" : "Click to record"}</span>}
        </button>
        {keys.length && !recording ? (
          <Button size="icon-xs" variant="ghost" aria-label={`Clear ${ariaLabel.toLowerCase()}`} className="text-muted-foreground" onClick={() => commit([])}>
            <XIcon />
          </Button>
        ) : null}
      </div>
      <p role="status" className={cn("text-xs text-destructive", error && "mt-1.5")}>{error}</p>
    </div>
  );
}
