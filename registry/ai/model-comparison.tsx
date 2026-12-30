"use client";
import { type ComponentProps } from "react";
import { CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAgentValue } from "@/hooks/use-agent-value";
import { Card } from "@/components/ui/card";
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
    <Card
      data-slot="model-comparison"
      className={cn("grid w-full max-w-md grid-cols-2 divide-x [&>*:nth-child(n+3)]:border-t text-sm wrap-anywhere", className)}
      {...props}
    >
      {results.map((r) => (
        <div key={r.name} className="flex flex-col gap-4 p-(--pad)">
          <h3 className="font-medium">{r.name}</h3>
          <p className="grow leading-6">{r.response}</p>
          <span className="flex flex-wrap justify-between gap-1 text-xs text-muted-foreground tabular-nums">
            <span>{r.latency}</span><span>{r.cost}</span>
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
    </Card>
  );
}
