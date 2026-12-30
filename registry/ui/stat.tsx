import { ArrowDownRightIcon, ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type StatProps = Omit<ComponentProps<"div">, "children"> & {
  label: ReactNode;
  value: ReactNode;
  /** Change as a ratio: 0.124 shows +12.4%. */
  change?: number;
  /** What the change compares with. */
  comparison?: string;
  /** Set when a drop is the good direction, such as churn. */
  lowerIsBetter?: boolean;
  /** Sparkline or other small chart. */
  chart?: ReactNode;
};

export function Stat({ className, label, value, change, comparison, lowerIsBetter, chart, ...props }: StatProps) {
  const flat = change !== undefined && Math.abs(change) < 0.0005;
  const good = change !== undefined && change > 0 !== !!lowerIsBetter;
  const Icon = flat ? ArrowRightIcon : (change ?? 0) > 0 ? ArrowUpRightIcon : ArrowDownRightIcon;
  return (
    <div data-slot="stat" className={cn("flex min-w-0 flex-col", className)} {...props}>
      <span className="truncate text-[13px] text-muted-foreground">{label}</span>
      <span className="mt-1 text-2xl/8 font-medium tracking-[-0.02em] tabular-nums">{value}</span>
      {change === undefined ? null : (
        <span className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs">
          <span className={cn("flex items-center gap-0.5 tabular-nums [&_svg]:-ms-0.5", flat ? "text-muted-foreground" : good ? "[&_svg]:text-success" : "text-destructive")}>
            <Icon className="size-3.5" aria-hidden />
            {change > 0 && !flat ? "+" : ""}
            {(change * 100).toLocaleString("en-US", { maximumFractionDigits: 1 })}%
          </span>
          {comparison ? <span className="text-muted-foreground">{comparison}</span> : null}
        </span>
      )}
      {chart ? <div className="mt-3">{chart}</div> : null}
    </div>
  );
}

/** Related figures on one surface, split by hairlines. Better than a row of separate tiles. */
export function StatGroup({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="stat-group" className={cn("@container w-full overflow-hidden rounded-2xl border border-border bg-card shadow-xs", className)} {...props}>
      {/* The grid is pulled out by a pixel, so only the lines between cells show. */}
      <div className="-me-px -mb-px grid grid-cols-2 @2xl:auto-cols-fr @2xl:grid-flow-col @2xl:grid-cols-none [&>*]:border-e [&>*]:border-b [&>*]:border-border [&>*]:px-5 [&>*]:py-4 @max-2xl:[&>*:last-child:nth-child(odd)]:col-span-2">{children}</div>
    </div>
  );
}
