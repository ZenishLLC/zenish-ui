"use client";

import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartTooltip } from "@/lib/chart-frame";

export type UptimeStatus = "operational" | "degraded" | "outage" | "maintenance";

export type UptimeDay = {
  date: string;
  status: UptimeStatus;
  uptime?: number;
  note?: string;
};

export type UptimeBarsProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly UptimeDay[];
  height?: number;
  label?: string;
  startLabel?: string;
  endLabel?: string;
  loading?: boolean;
  emptyMessage?: string;
};

const statusColor: Record<UptimeStatus, string> = {
  operational: "var(--success)",
  degraded: "var(--warning)",
  outage: "var(--destructive)",
  maintenance: "var(--muted-foreground)",
};

const statusText: Record<UptimeStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  outage: "Outage",
  maintenance: "Maintenance",
};

/** Status bar strip showing daily availability and incident history. */
export function UptimeBars({
  data,
  height = 96,
  label = "Service uptime",
  startLabel,
  endLabel = "Today",
  loading = false,
  emptyMessage,
  className,
  ...props
}: UptimeBarsProps) {
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: data.length });
  const active = activeIndex != null ? data[activeIndex] : undefined;

  const avgUptime =
    data.length > 0
      ? data.reduce((sum, d) => {
          const fallback = d.status === "operational" ? 100 : d.status === "degraded" ? 98.5 : d.status === "outage" ? 92 : 99.5;
          return sum + (d.uptime ?? fallback);
        }, 0) / data.length
      : 100;

  const announcement = active
    ? `${active.date}: ${statusText[active.status]}${active.uptime != null ? `, ${active.uptime.toFixed(2)}% uptime` : ""}${active.note ? `. ${active.note}` : ""}`
    : "";

  const summary =
    data.length > 0
      ? `${label}. ${avgUptime.toFixed(2)}% average uptime over ${data.length} days.`
      : `${label}. No history available.`;

  return (
    <ChartFrame
      data-slot="uptime-bars"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={data.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      {...props}
    >
      {({ width, height: h }) => {
        const barH = Math.max(28, h - 42);
        const gap = data.length > 40 ? 2 : 3;
        const barW = Math.max(3, (width - gap * Math.max(0, data.length - 1)) / Math.max(1, data.length));
        const activeX = activeIndex != null ? activeIndex * (barW + gap) + barW / 2 : 0;

        return (
          <div className="relative flex h-full w-full flex-col justify-between">
            <svg
              width={width}
              height={barH + 8}
              role="img"
              aria-label={label}
              tabIndex={0}
              onKeyDown={onKeyDown}
              onFocus={onFocus}
              onBlur={onBlur}
              onPointerLeave={() => setActiveIndex(null)}
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {data.map((day, i) => {
                const isActive = activeIndex === i;
                const dimmed = activeIndex != null && !isActive;
                return (
                  <rect
                    key={`${day.date}-${i}`}
                    x={i * (barW + gap)}
                    y={isActive ? 0 : 4}
                    width={barW}
                    height={isActive ? barH + 4 : barH}
                    rx={Math.min(3, barW / 2)}
                    fill={statusColor[day.status]}
                    onPointerEnter={() => setActiveIndex(i)}
                    style={{ opacity: dimmed ? 0.35 : 0.92, transition: "opacity 120ms ease, y 120ms ease", cursor: "pointer" }}
                  />
                );
              })}
            </svg>

            <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground tabular-nums">
              <span>{startLabel ?? `${data.length} days ago`}</span>
              <span className="h-px flex-1 bg-border" aria-hidden />
              <span className="font-medium text-foreground">{avgUptime.toFixed(2)}% uptime</span>
              <span className="h-px flex-1 bg-border" aria-hidden />
              <span>{endLabel}</span>
            </div>

            <ChartTooltip
              open={active != null}
              x={activeX}
              y={-6}
              containerWidth={width}
              title={active?.date ?? ""}
              entries={
                active
                  ? [
                      {
                        key: "status",
                        label: "Status",
                        value: statusText[active.status],
                        color: statusColor[active.status],
                      },
                      ...(active.uptime != null
                        ? [
                            {
                              key: "pct",
                              label: "Uptime",
                              value: `${active.uptime.toFixed(2)}%`,
                              color: statusColor[active.status],
                            },
                          ]
                        : []),
                    ]
                  : []
              }
              footer={active?.note}
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
