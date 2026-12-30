"use client";
import { type ComponentProps, useState } from "react";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAgentValue } from "@/hooks/use-agent-value";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type MemoryPanelProps = Omit<ComponentProps<"div">, keyof MemoryPanelData> & MemoryPanelData;
type MemoryPanelData = { value?: string[]; defaultValue?: string[]; onValueChange?: (items: string[]) => void };
export function MemoryPanel({ value, defaultValue = [], onValueChange, className, ...props }: MemoryPanelProps) {
  const [items, set] = useAgentValue(value, defaultValue, onValueChange);
  const [draft, edit] = useState("");
  return (
    <Card
      data-slot="memory-panel"
      className={cn(
        "w-full max-w-md divide-y text-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <h3 className="px-(--pad) py-4 font-medium">
        Saved memories
      </h3>
      {items.map((m, i) => (
        <div key={i} className="flex items-center gap-2 px-(--pad) py-2.5">
          <span className="grow">{m}</span>
          <Button
            size="icon-sm" className="-me-1.5 text-muted-foreground"
            variant="ghost"
            aria-label={"Forget " + m}
            onClick={() => set(items.filter((_, j) => i !== j))}
          >
            <XIcon />
          </Button>
        </div>
      ))}
      <form
        method="post"
        className="flex gap-2 px-(--pad) py-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.trim()) {
            set([...items, draft.trim()]);
            edit("");
          }
        }}
      >
        <Input
          aria-label="New memory"
          placeholder="Remember a preference"
          value={draft}
          onChange={(e) => edit(e.target.value)}
        />
        <Button type="submit" disabled={!draft.trim()}>
          Add
        </Button>
      </form>
    </Card>
  );
}
