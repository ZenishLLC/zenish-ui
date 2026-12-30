"use client";
import { type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

export type StockCardProps = Omit<ComponentProps<"div">, keyof StockCardData> & StockCardData;
type StockCardData = {
  symbol: string;
  company: string;
  currency?: string;
  ranges: { period: string; prices: number[] }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
};
export function StockCard({
  symbol,
  company,
  currency = "USD",
  ranges,
  value,
  defaultValue = ranges[0]?.period ?? "",
  onValueChange,
  className,
  ...props
}: StockCardProps) {
  const [period, set] = useAgentValue(value, defaultValue, onValueChange);
  const prices = ranges.find((r) => r.period === period)?.prices ?? [];
  const first = prices[0] ?? 0,
    last = prices.at(-1) ?? 0,
    min = Math.min(...prices),
    spread = Math.max(...prices) - min;
  const points = prices
    .map((p, i) => (i * 300) / Math.max(1, prices.length - 1) + "," + (spread ? 86 - (82 * (p - min)) / spread : 45))
    .join(" ");
  return (
    <div
      data-slot="stock-card"
      className={cn(
        "w-full max-w-sm min-w-0 rounded-2xl border bg-card p-4 text-sm shadow-sm wrap-anywhere tabular-nums",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-2">
        <h3 className="font-medium">{company}</h3>
        <Badge>{symbol}</Badge>
      </div>
      <div className="mt-3 flex flex-wrap items-baseline gap-2">
        {prices.length ? (
          <>
            <span className="text-2xl font-medium tracking-tight">
              {new Intl.NumberFormat("en-US", { style: "currency", currency }).format(last)}
            </span>
            <span className={cn("text-[13px]", last >= first ? "text-success" : "text-destructive")}>
              {last >= first ? "+" : ""}
              {(last - first).toFixed(2)} {first !== 0 && "(" + (((last - first) / first) * 100).toFixed(2) + "%)"}
            </span>
          </>
        ) : (
          "No prices available"
        )}
      </div>
      <svg
        className="my-4 h-24 w-full overflow-visible"
        role="img"
        aria-label={period + " prices: " + prices.join(", ")}
        viewBox="0 0 300 90"
        preserveAspectRatio="none"
      >
        <path d="M0 45H300" className="stroke-foreground/15" strokeDasharray="3 3" />
        <polyline
          points={points}
          className="fill-none stroke-brand stroke-2"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="flex flex-wrap gap-1">
        {ranges.map((r) => (
          <Button
            key={r.period}
            aria-pressed={r.period === period}
            size="sm"
            variant={period === r.period ? "secondary" : "ghost"}
            onClick={() => set(r.period)}
          >
            {r.period}
          </Button>
        ))}
      </div>
    </div>
  );
}
