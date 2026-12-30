"use client";

import { arc as d3Arc } from "d3-shape";
import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartLegend } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, mixColor, type ChartFormat } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type SunburstNode = {
  id: string;
  label: string;
  value?: number;
  color?: string;
  children?: readonly SunburstNode[];
};

export type SunburstProps = Omit<ComponentProps<"figure">, "children"> & {
  data: readonly SunburstNode[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  centerLabel?: string;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

type SunburstArc = {
  id: string;
  label: string;
  pathLabel: string;
  value: number;
  depth: number;
  startAngle: number;
  endAngle: number;
  color: string;
  rootId: string;
};

function nodeTotal(node: SunburstNode): number {
  if (node.children && node.children.length > 0) {
    return node.children.reduce((s, c) => s + nodeTotal(c), 0);
  }
  return Math.max(0, node.value ?? 0);
}

function flattenSunburst(
  nodes: readonly SunburstNode[],
  startAngle: number,
  endAngle: number,
  depth: number,
  parentPath: string,
  rootColor?: string,
  rootId?: string,
): SunburstArc[] {
  const total = nodes.reduce((s, n) => s + nodeTotal(n), 0);
  if (total <= 0) return [];
  const out: SunburstArc[] = [];
  let cursor = startAngle;

  nodes.forEach((node, idx) => {
    const val = nodeTotal(node);
    if (val <= 0) return;
    const span = ((endAngle - startAngle) * val) / total;
    const baseColor = depth === 0 ? getSeriesColor(idx, node.color) : (node.color ?? mixColor(rootColor!, Math.max(46, 82 - depth * 18)));
    const rId = rootId ?? node.id;
    const pathLabel = parentPath ? `${parentPath} / ${node.label}` : node.label;

    out.push({
      id: node.id,
      label: node.label,
      pathLabel,
      value: val,
      depth,
      startAngle: cursor,
      endAngle: cursor + span,
      color: baseColor,
      rootId: rId,
    });

    if (node.children && node.children.length > 0) {
      out.push(...flattenSunburst(node.children, cursor, cursor + span, depth + 1, pathLabel, rootColor ?? baseColor, rId));
    }
    cursor += span;
  });

  return out;
}

export function Sunburst({
  data,
  format = "compact",
  height = 224,
  label = "Sunburst chart",
  centerLabel = "Total",
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: SunburstProps) {
  const reduced = useReducedMotion();
  const arcs = flattenSunburst(data, 0, Math.PI * 2, 0, "");
  const maxDepth = arcs.reduce((m, a) => Math.max(m, a.depth), 0);
  const total = data.reduce((s, n) => s + nodeTotal(n), 0);

  const { activeIndex, setActiveIndex, hoveredSeries, setHoveredSeries, onKeyDown, onFocus, onBlur } =
    useChartInteraction({ count: arcs.length });

  const activeArc = activeIndex != null ? arcs[activeIndex] : undefined;
  const announcement = activeArc
    ? `${activeArc.pathLabel}: ${formatChartValue(activeArc.value, format)} (${total > 0 ? ((activeArc.value / total) * 100).toFixed(1) : "0"}%)`
    : "";

  const summary =
    arcs.length > 0
      ? `${label}. Total ${formatChartValue(total, format)} across ${data.length} top-level branches.`
      : `${label}. No data available.`;

  const displayVal = activeArc ? formatChartValue(activeArc.value, format) : formatChartValue(total, format);
  const displaySub = activeArc ? activeArc.label : centerLabel;

  return (
    <ChartFrame
      data-slot="sunburst"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={arcs.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showLegend ? (
          <ChartLegend
            series={data.map((d, i) => ({ key: d.id, label: d.label, color: getSeriesColor(i, d.color) }))}
            hoveredSeries={activeArc?.rootId ?? hoveredSeries}
            onHoverSeries={(key) => {
              setHoveredSeries(key);
              if (key == null) setActiveIndex(null);
            }}
          />
        ) : undefined
      }
      {...props}
    >
      {({ width, height: h }) => {
        const size = Math.min(width, h);
        const outerMax = Math.max(40, size / 2 - 8);
        const innerStart = outerMax * 0.44;
        const levels = maxDepth + 1;
        const ringGap = 2.5;
        const ringW = Math.max(10, (outerMax - innerStart - ringGap * (levels - 1)) / levels);

        return (
          <div className="relative flex h-full w-full items-center justify-center">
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
              className="block overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <g transform={`translate(${size / 2},${h / 2})`}>
                {arcs.map((item, i) => {
                  const r0 = innerStart + item.depth * (ringW + ringGap);
                  const r1 = r0 + ringW;
                  const isActive = activeIndex === i;
                  const matchesHover = hoveredSeries == null || item.rootId === hoveredSeries;
                  const dimmed = (activeIndex != null && !isActive && item.rootId !== activeArc?.rootId) || !matchesHover;
                  const d =
                    d3Arc()
                      .padAngle(0.015)
                      .cornerRadius(3)({
                        innerRadius: r0,
                        outerRadius: isActive ? r1 + 3 : r1,
                        startAngle: item.startAngle,
                        endAngle: item.endAngle,
                      }) ?? "";

                  return (
                    <motion.path
                      key={item.id}
                      d={d}
                      fill={item.color}
                      onPointerEnter={() => setActiveIndex(i)}
                      style={{ opacity: dimmed ? 0.24 : 1, transition: "opacity 150ms ease", cursor: "pointer" }}
                      initial={reduced ? false : { opacity: 0, scale: 0.94 }}
                      animate={{ opacity: dimmed ? 0.24 : 1, scale: 1 }}
                      transition={reduced ? instant : { ...motionPresets.settle, delay: item.depth * 0.05 }}
                    />
                  );
                })}

                <g pointerEvents="none" textAnchor="middle">
                  <text
                    y={-2}
                    fontSize={size < 180 ? 15 : 18}
                    fontWeight={600}
                    fill="var(--foreground)"
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {displayVal}
                  </text>
                  <text y={14} fontSize={11} fill="var(--muted-foreground)">
                    {displaySub.length > 14 ? `${displaySub.slice(0, 13)}…` : displaySub}
                  </text>
                </g>
              </g>
            </svg>
          </div>
        );
      }}
    </ChartFrame>
  );
}
