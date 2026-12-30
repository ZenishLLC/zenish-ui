"use client";
import { type ComponentProps } from "react";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Checkbox } from "@/components/ui/checkbox";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type KnowledgeSourcesProps = Omit<ComponentProps<"div">, keyof KnowledgeSourcesData> & KnowledgeSourcesData;
type KnowledgeSourcesData = {
  sources: { name: string; detail: string; indexing?: boolean }[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (names: string[]) => void;
};
export function KnowledgeSources({
  sources,
  value,
  defaultValue = [],
  onValueChange,
  className,
  ...props
}: KnowledgeSourcesProps) {
  const [selected, set] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <div
      data-slot="knowledge-sources"
      className={cn("grid w-full max-w-xs gap-4 text-sm wrap-anywhere", className)}
      {...props}
    >
      <h3 className="flex items-center justify-between font-medium">
        Knowledge sources<Badge>{selected.length} selected</Badge>
      </h3>
      {sources.map((s) => (
        <Checkbox
          key={s.name}
          checked={selected.includes(s.name)}
          disabled={s.indexing}
          onCheckedChange={(v) => set(v ? [...selected, s.name] : selected.filter((n) => n !== s.name))}
          description={s.detail}
        >
          <span className="flex items-center gap-2">
            {s.name}
            {s.indexing && <Spinner label="Indexing" />}
          </span>
        </Checkbox>
      ))}
    </div>
  );
}
