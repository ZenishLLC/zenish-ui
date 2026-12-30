"use client";
import { type ComponentProps } from "react";
import { FileCodeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ChangeSummaryProps = Omit<ComponentProps<"div">, keyof ChangeSummaryData> & ChangeSummaryData;
type ChangeSummaryData = {
  files: { path: string; added: number; removed: number }[];
  onSelect: (path: string) => void;
};
export function ChangeSummary({ files, onSelect, className, ...props }: ChangeSummaryProps) {
  const sum = (k: "added" | "removed") => files.reduce((s, f) => s + f[k], 0);
  return (
    <div data-slot="change-summary" className={cn("w-full max-w-sm tabular-nums", className)} {...props}>
      <div className="mb-2 flex gap-2 px-2 text-[13px] font-medium">
        {files.length} files changed<span className="ms-auto text-success">+{sum("added")}</span>
        <span className="text-destructive">−{sum("removed")}</span>
      </div>
      {files.map((f) => (
        <Button
          key={f.path}
          size="sm"
          variant="ghost"
          className="w-full justify-start"
          onClick={() => onSelect(f.path)}
        >
          <FileCodeIcon />
          <span className="truncate font-mono text-xs">{f.path}</span>
          <span className="ms-auto text-success">+{f.added}</span>
          <span className="text-destructive">−{f.removed}</span>
          <span className="flex gap-0.5" aria-hidden>
            {Array.from({ length: 5 }, (_, i) => (
              <span
                key={i}
                className={cn(
                  "h-2.5 w-1 rounded-xs",
                  i < Math.round((5 * f.added) / Math.max(1, f.added + f.removed)) ? "bg-success" : "bg-destructive",
                )}
              />
            ))}
          </span>
        </Button>
      ))}
    </div>
  );
}
