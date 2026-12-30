"use client";
import { type ComponentProps } from "react";
import { Spinner } from "@/components/ui/spinner";
import { Checkbox } from "@/components/ui/checkbox";
import { useAgentValue } from "@/hooks/use-agent-value";
import { Card } from "@/components/ui/card";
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
    <Card
      data-slot="knowledge-sources"
      className={cn("w-full max-w-md divide-y text-sm wrap-anywhere [&>label]:w-full [&>label]:opacity-100 [&>label]:px-(--pad) [&>label]:py-3.5", className)}
      {...props}
    >
      <h3 className="flex items-center justify-between gap-2 px-(--pad) py-4 font-medium">
        Knowledge sources<span className="text-[13px] font-normal text-muted-foreground tabular-nums">{selected.length} selected</span>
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
    </Card>
  );
}
