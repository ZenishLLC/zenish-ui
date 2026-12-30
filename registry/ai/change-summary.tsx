"use client";
import { type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ChangeSummaryProps = Omit<ComponentProps<"div">, keyof ChangeSummaryData> & ChangeSummaryData;
type ChangeSummaryData = {
  files: { path: string; added: number; removed: number }[];
  onSelect: (path: string) => void;
};
export function ChangeSummary({ files, onSelect, className, ...props }: ChangeSummaryProps) {
  const sum = (k: "added" | "removed") => files.reduce((s, f) => s + f[k], 0);
  return (
    <Card data-slot="change-summary" className={cn("w-full max-w-md divide-y text-sm tabular-nums", className)} {...props}>
      <div className="flex gap-2 px-(--pad) py-4 font-medium">
        {files.length} {files.length === 1 ? "file" : "files"} changed<span className="ms-auto text-success">+{sum("added")}</span>
        <span className="text-destructive">−{sum("removed")}</span>
      </div>
      {files.map((f) => (
        <Button
          key={f.path}
          size="sm"
          variant="ghost"
          className="h-12 w-full justify-start gap-3 rounded-none px-(--pad) last:rounded-b-2xl focus-visible:-outline-offset-2"
          onClick={() => onSelect(f.path)}
        >
          <span className="truncate font-mono font-normal">{f.path}</span>
          <span className="ms-auto text-success">+{f.added}</span>
          <span className="min-w-6 text-end text-destructive">−{f.removed}</span>
          <span className="flex gap-0.5" aria-hidden>
            {Array.from({ length: 5 }, (_, i) => (
              <span
                key={i}
                className={cn(
                  "h-2.5 w-1 rounded-xs",
                  !f.added && !f.removed ? "bg-muted" : i < Math.round((5 * f.added) / Math.max(1, f.added + f.removed)) ? "bg-success" : "bg-destructive",
                )}
              />
            ))}
          </span>
        </Button>
      ))}
    </Card>
  );
}
