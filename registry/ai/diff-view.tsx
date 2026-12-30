"use client";
import { type ComponentProps } from "react";
import { Rows2Icon, Columns2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAgentValue } from "@/hooks/use-agent-value";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
type Mode = "unified" | "split";
function line(text: string | undefined, sign: string) {
  return (
    <div
      className={cn(
        "flex gap-3 px-(--pad) whitespace-pre-wrap",
        text === undefined ? "bg-tray" : sign === "+" ? "bg-success/8" : sign === "−" ? "bg-destructive/8" : "",
      )}
    >
      <span className="w-2 shrink-0">{text !== undefined && sign}</span>
      {text}
    </div>
  );
}
export type DiffViewProps = Omit<ComponentProps<"div">, keyof DiffViewData> & DiffViewData;
type DiffViewData = {
  rows: { before?: string; after?: string }[];
  value?: Mode;
  defaultValue?: Mode;
  onValueChange?: (mode: Mode) => void;
  file: string;
};
export function DiffView({
  rows,
  value,
  defaultValue = "unified",
  onValueChange,
  file,
  className,
  ...props
}: DiffViewProps) {
  const [mode, set] = useAgentValue(value, defaultValue, onValueChange);
  const split = mode === "split";
  return (
    <Card
      data-slot="diff-view"
      className={cn(
        "w-full max-w-md min-w-0 overflow-hidden text-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <div className="flex items-center justify-between gap-2 border-b px-(--pad) py-3">
        <span className="truncate font-mono text-xs">{file}</span>
        <Button size="xs" variant="outline" onClick={() => set(split ? "unified" : "split")}>
          {split ? <Rows2Icon /> : <Columns2Icon />}
          {split ? "Unified" : "Split"}
        </Button>
      </div>
      <div dir="ltr" className="py-3 font-mono text-xs leading-6">
        {rows.map(({ before, after }, i) => (
          <div key={i} className={cn(split && "grid grid-cols-2 divide-x")}>
            {(split || before !== undefined) && line(before, before === after ? " " : "−")}
            {(split || (after !== undefined && before !== after)) && line(after, before === after ? " " : "+")}
          </div>
        ))}
      </div>
    </Card>
  );
}
