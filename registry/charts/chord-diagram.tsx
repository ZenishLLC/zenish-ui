"use client";

import { arc as d3Arc } from "d3-shape";
import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartKey, ChartTooltip } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, type ChartFormat } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type ChordGroup = {
  id: string;
  label: string;
  color?: string;
};

export type ChordDiagramProps = Omit<ComponentProps<"figure">, "children"> & {
  groups: readonly ChordGroup[];
  /** Square matrix where matrix[i][j] is the flow from group i to group j. */
  matrix: readonly (readonly number[])[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  padAngle?: number;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

type ArcSpan = {
  index: number;
  startAngle: number;
  endAngle: number;
  total: number;
  color: string;
  group: ChordGroup;
};

type RibbonSpan = {
  id: string;
  source: number;
  target: number;
  s0: number;
  s1: number;
  t0: number;
  t1: number;
  value: number;
  reverseValue: number;
  color: string;
};

function computeChords(groups: readonly ChordGroup[], matrix: readonly (readonly number[])[], padAngle: number) {
  const n = groups.length;
  const totals = groups.map((_, i) => {
    const row = matrix[i] ?? [];
    let sum = 0;
    for (let j = 0; j < n; j++) sum += Math.max(0, row[j] ?? 0);
    return sum;
  });
  const grandTotal = totals.reduce((a, b) => a + b, 0);
  if (grandTotal <= 0 || n === 0) return { arcs: [] as ArcSpan[], ribbons: [] as RibbonSpan[], grandTotal: 0 };

  const usableAngle = Math.max(0.2, Math.PI * 2 - padAngle * n);
  const k = usableAngle / grandTotal;

  const arcs: ArcSpan[] = [];
  const cursors: number[] = [];
  let angle = 0;
  for (let i = 0; i < n; i++) {
    const startAngle = angle;
    const endAngle = angle + totals[i]! * k;
    arcs.push({
      index: i,
      startAngle,
      endAngle,
      total: totals[i]!,
      color: getSeriesColor(i, groups[i]!.color),
      group: groups[i]!,
    });
    cursors.push(startAngle);
    angle = endAngle + padAngle;
  }

  const ribbons: RibbonSpan[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i; j < n; j++) {
      const fwd = Math.max(0, matrix[i]?.[j] ?? 0);
      const rev = i === j ? 0 : Math.max(0, matrix[j]?.[i] ?? 0);
      if (fwd === 0 && rev === 0) continue;

      const s0 = cursors[i]!;
      const s1 = s0 + fwd * k;
      cursors[i] = s1;

      const t0 = cursors[j]!;
      const t1 = t0 + (i === j ? 0 : rev * k);
      cursors[j] = t1;

      const dominant = fwd >= rev ? i : j;
      ribbons.push({
        id: `${i}-${j}`,
        source: i,
        target: j,
        s0,
        s1,
        t0,
        t1: i === j ? s1 : t1,
        value: fwd,
        reverseValue: rev,
        color: arcs[dominant]!.color,
      });
    }
  }

  return { arcs, ribbons, grandTotal };
}

function ribbonPath(r: number, s0: number, s1: number, t0: number, t1: number): string {
  // d3 arc angles measure clockwise from 12 o'clock.
  const pt = (a: number) => [Math.sin(a) * r, -Math.cos(a) * r] as const;
  const [sx0, sy0] = pt(s0);
  const [sx1, sy1] = pt(s1);
  const [tx0, ty0] = pt(t0);
  const [tx1, ty1] = pt(t1);
  const largeS = s1 - s0 > Math.PI ? 1 : 0;
  const largeT = t1 - t0 > Math.PI ? 1 : 0;
  return [
    `M ${sx0} ${sy0}`,
    `A ${r} ${r} 0 ${largeS} 1 ${sx1} ${sy1}`,
    `Q 0 0 ${tx0} ${ty0}`,
    `A ${r} ${r} 0 ${largeT} 1 ${tx1} ${ty1}`,
    `Q 0 0 ${sx0} ${sy0}`,
    "Z",
  ].join(" ");
}

export function ChordDiagram({
  groups,
  matrix,
  format = "compact",
  height = 220,
  label = "Chord diagram",
  padAngle = 0.06,
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: ChordDiagramProps) {
  const reduced = useReducedMotion();
  const { arcs, ribbons, grandTotal } = computeChords(groups, matrix, padAngle);
  const { activeIndex, setActiveIndex, hoveredSeries, setHoveredSeries, onKeyDown, onFocus, onBlur } =
    useChartInteraction({ count: groups.length });

  const resolvedIndex =
    activeIndex ?? (hoveredSeries != null ? groups.findIndex((g) => g.id === hoveredSeries) : -1);
  const activeArc = resolvedIndex >= 0 ? arcs[resolvedIndex] : undefined;

  const announcement = activeArc
    ? `${activeArc.group.label}: ${formatChartValue(activeArc.total, format)} total outgoing connections`
    : "";

  const summary =
    arcs.length > 0
      ? `${label}. ${groups.length} groups with ${formatChartValue(grandTotal, format)} total flow.`
      : `${label}. No relationships available.`;

  const keyRows = arcs.map((a) => ({ key: a.group.id, label: a.group.label, color: a.color, value: formatChartValue(matrix[a.index]?.reduce((sum, v) => sum + v, 0) ?? 0, format) }));

  return (
    <ChartFrame
      data-slot="chord-diagram"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={arcs.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      {...props}
    >
      {({ width, height: h }) => {
        const size = Math.min(showLegend ? width * 0.48 : width, h);
        const outerR = Math.max(40, size / 2 - 3);
        const innerR = outerR - 7;
        const ribbonR = innerR - 3;

        const topFlows =
          activeArc != null
            ? groups
                .map((g, j) => ({
                  key: g.id,
                  label: `→ ${g.label}`,
                  value: formatChartValue(matrix[activeArc.index]?.[j] ?? 0, format),
                  raw: matrix[activeArc.index]?.[j] ?? 0,
                  color: arcs[j]?.color ?? getSeriesColor(j),
                }))
                .filter((x) => x.raw > 0)
                .sort((a, b) => b.raw - a.raw)
                .slice(0, 4)
            : [];

        return (
          <div className="relative flex h-full w-full items-center justify-center gap-[8%]">
            <svg
              width={size}
              height={h}
              role="img"
              aria-label={label}
              tabIndex={0}
              onKeyDown={onKeyDown}
              onFocus={onFocus}
              onBlur={onBlur}
              onPointerLeave={() => setActiveIndex(null)}
              className="block shrink-0 overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <g transform={`translate(${size / 2},${h / 2})`}>
                {ribbons.map((rb, idx) => {
                  const connected =
                    resolvedIndex < 0 || rb.source === resolvedIndex || rb.target === resolvedIndex;
                  return (
                    <motion.path
                      key={rb.id}
                      d={ribbonPath(ribbonR, rb.s0, rb.s1, rb.t0, rb.t1)}
                      fill={rb.color}
                      style={{
                        opacity: connected ? (resolvedIndex >= 0 ? 0.62 : 0.34) : 0.06,
                        transition: "opacity 150ms ease",
                      }}
                      initial={reduced ? false : { opacity: 0 }}
                      animate={{ opacity: connected ? (resolvedIndex >= 0 ? 0.62 : 0.34) : 0.06 }}
                      transition={reduced ? instant : { duration: 0.4, delay: Math.min(0.2, idx * 0.02) }}
                    />
                  );
                })}

                {arcs.map((a) => {
                  const isActive = resolvedIndex === a.index;
                  const dimmed = resolvedIndex >= 0 && !isActive;
                  const d =
                    d3Arc().cornerRadius(3)({
                      innerRadius: innerR,
                      outerRadius: isActive ? outerR + 2.5 : outerR,
                      startAngle: a.startAngle,
                      endAngle: a.endAngle,
                    }) ?? "";
                  return (
                    <motion.path
                      key={a.group.id}
                      d={d}
                      fill={a.color}
                      onPointerEnter={() => setActiveIndex(a.index)}
                      style={{ opacity: dimmed ? 0.32 : 1, transition: "opacity 150ms ease", cursor: "pointer" }}
                      initial={reduced ? false : { opacity: 0, scale: 0.94 }}
                      animate={{ opacity: dimmed ? 0.32 : 1, scale: 1 }}
                      transition={reduced ? instant : { ...motionPresets.settle, delay: a.index * 0.04 }}
                    />
                  );
                })}
              </g>
            </svg>
            {showLegend ? (
              <ChartKey activeKey={activeArc?.group.id ?? hoveredSeries} onActive={(i) => setHoveredSeries(i == null ? null : keyRows[i]!.key)} rows={keyRows} />
            ) : null}

            <ChartTooltip
              open={activeArc != null && topFlows.length > 0}
              x={width / 2}
              y={10}
              containerWidth={width}
              title={activeArc?.group.label ?? ""}
              entries={topFlows}
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
