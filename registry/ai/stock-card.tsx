"use client";
import { type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { useAgentValue } from "@/hooks/use-agent-value";
import { Card } from "@/components/ui/card";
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
  const y = (price: number) => spread ? 86 - (82 * (price - min)) / spread : 45;
  const points = prices
    .map((p, i) => ((prices.length === 1 ? 1 : i) * 300) / Math.max(1, prices.length - 1) + "," + y(p))
    .join(" ");
  return (
    <Card
      data-slot="stock-card"
      className={cn(
        "w-full max-w-md min-w-0 p-(--pad) text-sm tabular-nums wrap-anywhere",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-2">
        <h3 className="font-medium">{company}</h3>
        <span className="text-[13px] text-muted-foreground">{symbol}</span>
      </div>
      <div className="mt-3 flex flex-wrap items-baseline gap-2">
        {prices.length ? (
          <>
            <span className="text-3xl font-medium tracking-tight">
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
      <div className="relative my-5 h-28">
        <svg
          className="h-full w-full overflow-visible rtl:-scale-x-100"
          role="img"
          aria-label={period + " prices: " + prices.join(", ")}
          viewBox="0 0 300 90"
          preserveAspectRatio="none"
        >
          <path d={"M0 " + y(first) + "H300"} className="stroke-foreground/15" strokeDasharray="3 3" />
          <polyline
            points={points}
            className="fill-none stroke-brand stroke-2"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {prices.length > 0 && <span aria-hidden className="absolute end-0 size-2 translate-x-1/2 -translate-y-1/2 rounded-full bg-brand ring-2 ring-card rtl:-translate-x-1/2" style={{ top: y(last) / 90 * 100 + "%" }} />}
      </div>
      <div className="flex flex-wrap gap-1 border-t pt-3">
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
    </Card>
  );
}
