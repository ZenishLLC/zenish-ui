"use client";

import { RotateCwIcon } from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type TerminalLine = { /** Typed out after a prompt. */ command: string } | { output: string; tone?: "default" | "muted" | "success" | "warning" | "error"; /** Milliseconds before it appears. */ after?: number };
export type TerminalProps = { lines: TerminalLine[]; title?: string; /** Milliseconds per letter. */ speed?: number; className?: string };

const tones = { default: "", muted: "text-white/55", success: "text-[oklch(0.82_0.15_155)]", warning: "text-[oklch(0.86_0.13_85)]", error: "text-[oklch(0.76_0.15_25)]" };

/** Plays a short session once it is in view. The full text is there for screen readers from the start. */
export function Terminal({ lines, title = "Terminal", speed = 32, className }: TerminalProps) {
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: 0.5 });
  const reduce = useReducedMotion();
  const [at, setAt] = useState({ line: 0, letter: 0 });
  const done = at.line >= lines.length;
  useEffect(() => {
    if (!seen || done) return;
    if (reduce) return setAt({ line: lines.length, letter: 0 });
    const line = lines[at.line]!;
    const typing = "command" in line && at.letter < line.command.length;
    const wait = typing ? speed : "command" in line ? 320 : (line.after ?? 140);
    const timer = setTimeout(() => setAt(typing ? { ...at, letter: at.letter + 1 } : { line: at.line + 1, letter: 0 }), at.line === 0 && at.letter === 0 ? 500 : wait);
    return () => clearTimeout(timer);
  }, [seen, done, at, lines, speed, reduce]);
  const text = (line: TerminalLine) => ("command" in line ? `$ ${line.command}` : line.output);
  return (
    <div ref={box} data-slot="terminal" dir="ltr" className={cn("w-full overflow-hidden rounded-2xl bg-[oklch(0.19_0.006_264)] text-[oklch(0.95_0.002_264)] shadow-lg ring-1 ring-white/10", className)}>
      <div className="flex h-10 items-center border-b border-white/10 ps-4 pe-1.5 text-xs text-white/70">
        <span className="flex-1 truncate">{title}</span>
        <Button size="icon-sm" variant="ghost" aria-label="Play again" onClick={() => setAt({ line: 0, letter: 0 })} className={cn("text-white/70 transition-opacity hover:bg-white/10 hover:text-white", !done && "pointer-events-none opacity-0")} tabIndex={done ? 0 : -1}>
          <RotateCwIcon />
        </Button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px]/6">
        <span className="sr-only">{lines.map(text).join("\n")}</span>
        {lines.map((line, i) => {
          const command = "command" in line;
          const now = i === at.line;
          const shown = i < at.line ? text(line) : now && command ? `$ ${line.command.slice(0, at.letter)}` : "";
          return (
            <span key={i} aria-hidden className={cn("block min-h-6", !command && tones[line.tone ?? "default"])}>
              {command && shown ? <><span className="text-white/45">$ </span>{shown.slice(2)}</> : shown}
              {(now && command) || (done && i === lines.length - 1) ? <span className="ms-0.5 inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] animate-caret bg-current opacity-80" /> : null}
            </span>
          );
        })}
      </pre>
    </div>
  );
}
