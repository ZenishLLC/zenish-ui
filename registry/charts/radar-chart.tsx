"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartLegend, ChartTooltip } from "@/lib/chart-frame";
import {
  buildDataSummary,
  formatChartValue,
  getSeriesColor,
  readIndexLabel,
  readNumeric,
  truncateLabel,
  type ChartDatum,
  type ChartFormat,
  type ChartSeries,
} from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type RadarChartProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly ChartDatum[];
  series: readonly ChartSeries[];
  index: string;
  format?: ChartFormat;
  height?: number;
  label?: string;
  max?: number;
  gridShape?: "polygon" | "circle";
  levels?: number;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

export function RadarChart({
  data,
  series,
  index,
  format = "number",
  height = 230,
  label = "Radar chart",
  max,
  gridShape = "polygon",
  levels = 4,
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: RadarChartProps) {
  const reduced = useReducedMotion();
  const { activeIndex, setActiveIndex, hoveredSeries, setHoveredSeries, onKeyDown, onFocus, onBlur } =
    useChartInteraction({ count: data.length });

  const allVals = data.flatMap((row) => series.map((s) => Math.max(0, readNumeric(row, s.key))));
  const computedMax = max ?? Math.max(1, ...allVals);
  const axes = data.map((d, i) => readIndexLabel(d, index) || String(i));

  const activeDatum = activeIndex != null ? data[activeIndex] : undefined;
  const activeAxis = activeIndex != null ? (axes[activeIndex] ?? "") : "";
  const announcement =
    activeDatum != null
      ? `${activeAxis}: ${series.map((s) => `${s.label} ${formatChartValue(readNumeric(activeDatum, s.key), format)}`).join(", ")}`
      : "";

  const summary = buildDataSummary(label, data, index, series, format);

  return (
    <ChartFrame
      data-slot="radar-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={data.length < 3 || series.length === 0}
      emptyMessage={emptyMessage ?? "At least three axes are needed."}
      className={className}
      legend={
        showLegend && series.length > 1 ? (
          <ChartLegend series={series} hoveredSeries={hoveredSeries} onHoverSeries={setHoveredSeries} />
        ) : undefined
      }
      {...props}
    >
      {({ width, height: h }) => {
        const cx = width / 2;
        const cy = h / 2;
        const radius = Math.max(36, Math.min(width / 2 - 48, h / 2 - 26));
        const angleStep = (Math.PI * 2) / data.length;
        const angleFor = (i: number) => -Math.PI / 2 + i * angleStep;

        const pointAt = (i: number, ratio: number) => {
          const a = angleFor(i);
          return { x: cx + Math.cos(a) * radius * ratio, y: cy + Math.sin(a) * radius * ratio };
        };

        const activePt = activeIndex != null ? pointAt(activeIndex, 0.7) : { x: cx, y: cy };

        return (
          <div className="relative h-full w-full">
            <svg
              width={width}
              height={h}
              role="img"
              aria-label={label}
              tabIndex={0}
              onKeyDown={onKeyDown}
              onFocus={onFocus}
              onBlur={onBlur}
              onPointerLeave={() => setActiveIndex(null)}
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {/* Concentric grid rings */}
              {Array.from({ length: levels }, (_, li) => {
                const ratio = (li + 1) / levels;
                if (gridShape === "circle") {
                  return (
                    <circle
                      key={li}
                      cx={cx}
                      cy={cy}
                      r={radius * ratio}
                      fill="none"
                      stroke="var(--border)"
                      strokeWidth={1}
                    />
                  );
                }
                const poly = axes
                  .map((_, ai) => {
                    const p = pointAt(ai, ratio);
                    return `${p.x},${p.y}`;
                  })
                  .join(" ");
                return <polygon key={li} points={poly} fill="none" stroke="var(--border)" strokeWidth={1} />;
              })}

              {/* Radial spokes & labels */}
              {axes.map((axis, ai) => {
                const end = pointAt(ai, 1);
                const labelPt = pointAt(ai, 1.18);
                const cos = Math.cos(angleFor(ai));
                const anchor = Math.abs(cos) < 0.2 ? "middle" : cos > 0 ? "start" : "end";
                const isActive = activeIndex === ai;
                return (
                  <g key={axis} onPointerEnter={() => setActiveIndex(ai)} style={{ cursor: "pointer" }}>
                    <line
                      x1={cx}
                      y1={cy}
                      x2={end.x}
                      y2={end.y}
                      stroke={isActive ? "var(--input)" : "var(--border)"}
                      strokeWidth={isActive ? 1.5 : 1}
                    />
                    <text
                      x={labelPt.x}
                      y={labelPt.y}
                      dy="0.35em"
                      textAnchor={anchor}
                      fontSize={11}
                      fontWeight={isActive ? 600 : 400}
                      fill={isActive ? "var(--foreground)" : "var(--muted-foreground)"}
                    >
                      {truncateLabel(axis, width < 310 ? 7 : 11)}
                    </text>
                  </g>
                );
              })}

              {/* Series polygons */}
              {series.map((s, si) => {
                const color = getSeriesColor(si, s.color);
                const dimmed = hoveredSeries != null && hoveredSeries !== s.key;
                const pts = data.map((row, ai) => {
                  const ratio = Math.max(0, Math.min(1, readNumeric(row, s.key) / computedMax));
                  return pointAt(ai, ratio);
                });
                const pointsStr = pts.map((p) => `${p.x},${p.y}`).join(" ");

                return (
                  <motion.g
                    key={s.key}
                    style={{ opacity: dimmed ? 0.18 : 1, transition: "opacity 150ms ease", transformOrigin: `${cx}px ${cy}px` }}
                    initial={reduced ? false : { opacity: 0, scale: 0.84 }}
                    animate={{ opacity: dimmed ? 0.18 : 1, scale: 1 }}
                    transition={reduced ? instant : { ...motionPresets.settle, delay: si * 0.06 }}
                  >
                    <polygon points={pointsStr} fill={color} fillOpacity={0.16} stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
                    {pts.map((pt, ai) => (
                      <circle
                        key={ai}
                        cx={pt.x}
                        cy={pt.y}
                        r={activeIndex === ai ? 4 : 2.5}
                        fill={activeIndex === ai ? color : "var(--card)"}
                        stroke={color}
                        strokeWidth={1.6}
                        onPointerEnter={() => setActiveIndex(ai)}
                        style={{ cursor: "pointer" }}
                      />
                    ))}
                  </motion.g>
                );
              })}
            </svg>

            <ChartTooltip
              open={activeIndex != null && activeDatum != null}
              x={activePt.x}
              y={10}
              containerWidth={width}
              title={activeAxis}
              entries={series.map((s, si) => ({
                key: s.key,
                label: s.label,
                value: formatChartValue(readNumeric(activeDatum, s.key), format),
                color: getSeriesColor(si, s.color),
                dimmed: hoveredSeries != null && hoveredSeries !== s.key,
              }))}
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
