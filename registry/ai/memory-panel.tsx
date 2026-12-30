"use client";
import { type ComponentProps, useState } from "react";
import { BrainIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type MemoryPanelProps = Omit<ComponentProps<"div">, keyof MemoryPanelData> & MemoryPanelData;
type MemoryPanelData = { value?: string[]; defaultValue?: string[]; onValueChange?: (items: string[]) => void };
export function MemoryPanel({ value, defaultValue = [], onValueChange, className, ...props }: MemoryPanelProps) {
  const [items, set] = useAgentValue(value, defaultValue, onValueChange);
  const [draft, edit] = useState("");
  return (
    <div
      data-slot="memory-panel"
      className={cn(
        "w-full max-w-sm min-w-0 rounded-2xl border bg-card p-4 text-sm shadow-sm wrap-anywhere",
        className,
      )}
      {...props}
    >
      <h3 className="mb-2 flex items-center gap-2 font-medium">
        <BrainIcon className="size-4" />
        Saved memories <Badge>{items.length}</Badge>
      </h3>
      {items.map((m, i) => (
        <div key={i} className="flex items-center gap-2 border-b py-2 text-[13px]">
          <span className="grow">{m}</span>
          <Button
            size="icon-sm"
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
        className="mt-3 flex gap-2"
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
    </div>
  );
}
