"use client";

import { ChevronRightIcon } from "lucide-react";
import { useState } from "react";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
export type JsonViewerProps = {
  data: Json;
  /** Levels open at first. */
  depth?: number;
  className?: string;
  "aria-label"?: string;
};

function Leaf({ value }: { value: string | number | boolean | null }) {
  if (typeof value === "string") return <span className="wrap-anywhere text-success">&quot;{value}&quot;</span>;
  return <span className={typeof value === "number" ? "text-brand" : "text-warning"}>{String(value)}</span>;
}

function Node({ name, value, level, depth, last }: { name?: string; value: Json; level: number; depth: number; last: boolean }) {
  const [open, setOpen] = useState(level < depth);
  const label = name === undefined ? null : <span className="text-foreground">{name}<span className="text-muted-foreground">: </span></span>;
  const comma = last ? null : <span className="text-muted-foreground">,</span>;
  if (value === null || typeof value !== "object") {
    return (
      <div className="ps-4">
        {label}
        <Leaf value={value} />
        {comma}
      </div>
    );
  }
  const list = Array.isArray(value);
  const entries = list ? value.map((item): [undefined, Json] => [undefined, item]) : Object.entries(value);
  const [start, end] = list ? ["[", "]"] : ["{", "}"];
  if (!entries.length) return <div className="ps-4">{label}<span className="text-muted-foreground">{start}{end}</span>{comma}</div>;
  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full cursor-default items-center rounded-sm text-start outline-none hover:bg-foreground/4 focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-ring">
        <ChevronRightIcon className={cn("me-0.5 size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 ease-out", open && "rotate-90")} />
        <span>
          {label}
          <span className="text-muted-foreground">
            {start}
            {open ? "" : ` ${entries.length} ${list ? "items" : "fields"} ${end}`}
          </span>
          {open ? null : comma}
        </span>
      </button>
      {open ? (
        <>
          <div className="ms-[6.5px] border-s border-border ps-2">
            {entries.map(([key, item], i) => (
              <Node key={key ?? i} name={key} value={item} level={level + 1} depth={depth} last={i === entries.length - 1} />
            ))}
          </div>
          <div className="ps-4 text-muted-foreground">{end}{comma}</div>
        </>
      ) : null}
    </div>
  );
}

export function JsonViewer({ data, depth = 2, className, "aria-label": ariaLabel = "JSON" }: JsonViewerProps) {
  return (
    <div dir="ltr" data-slot="json-viewer" role="group" aria-label={ariaLabel} className={cn("relative w-full overflow-auto rounded-2xl border border-border bg-card p-3 pe-11 font-mono text-xs/6 shadow-xs", className)}>
      <CopyButton value={JSON.stringify(data, null, 2)} aria-label="Copy JSON" className="absolute end-2 top-2" />
      <Node value={data} level={0} depth={depth} last />
    </div>
  );
}
