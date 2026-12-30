"use client";
import { type ComponentProps } from "react";
import { CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type ModelComparisonProps = Omit<ComponentProps<"div">, keyof ModelComparisonData> & ModelComparisonData;
type ModelComparisonData = {
  results: { name: string; response: string; latency: string; cost: string }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
};
export function ModelComparison({
  results,
  value,
  defaultValue = "",
  onValueChange,
  className,
  ...props
}: ModelComparisonProps) {
  const [choice, set] = useAgentValue(value, defaultValue, onValueChange);
  return (
    <div
      data-slot="model-comparison"
      className={cn("grid w-full max-w-md grid-cols-2 gap-2 text-sm wrap-anywhere", className)}
      {...props}
    >
      {results.map((r) => (
        <div key={r.name} className="flex flex-col gap-3 rounded-xl border bg-card p-3 shadow-xs">
          <h3 className="font-medium">{r.name}</h3>
          <p className="grow text-[13px] leading-5">{r.response}</p>
          <span className="text-xs text-muted-foreground tabular-nums">
            {r.latency} · {r.cost}
          </span>
          <Button
            aria-pressed={choice === r.name}
            variant={choice === r.name ? "primary" : "outline"}
            size="sm"
            onClick={() => set(r.name)}
          >
            {choice === r.name ? (
              <>
                <CheckIcon />
                Chosen
              </>
            ) : (
              "Choose"
            )}
          </Button>
        </div>
      ))}
    </div>
  );
}
