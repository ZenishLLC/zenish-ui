"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, type ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartTooltip } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, truncateLabel, type ChartFormat } from "@/lib/chart-utils";
import { instant } from "@/lib/motion";

export type SankeyNode = {
  id: string;
  label: string;
  color?: string;
};

export type SankeyLink = {
  source: string;
  target: string;
  value: number;
};

export type SankeyChartProps = Omit<ComponentProps<"figure">, "children"> & {
  nodes: readonly SankeyNode[];
  links: readonly SankeyLink[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  nodeWidth?: number;
  nodeGap?: number;
  loading?: boolean;
  emptyMessage?: string;
};

type LayoutNode = SankeyNode & {
  col: number;
  value: number;
  x: number;
  y: number;
  h: number;
  color: string;
};

type LayoutLink = SankeyLink & {
  sx: number;
  tx: number;
  sy: number;
  ty: number;
  thickness: number;
  sourceLabel: string;
  targetLabel: string;
  sourceColor: string;
  targetColor: string;
};

function computeSankeyLayout(
  nodes: readonly SankeyNode[],
  links: readonly SankeyLink[],
  width: number,
  height: number,
  nodeWidth: number,
  nodeGap: number,
): { nodes: LayoutNode[]; links: LayoutLink[]; maxCol: number } {
  const validLinks = links.filter((l) => l.value > 0 && nodes.some((n) => n.id === l.source) && nodes.some((n) => n.id === l.target));
  const incoming = new Map<string, number>();
  const outgoing = new Map<string, number>();
  const parents = new Map<string, string[]>();

  for (const n of nodes) {
    incoming.set(n.id, 0);
    outgoing.set(n.id, 0);
    parents.set(n.id, []);
  }
  for (const l of validLinks) {
    outgoing.set(l.source, (outgoing.get(l.source) ?? 0) + l.value);
    incoming.set(l.target, (incoming.get(l.target) ?? 0) + l.value);
    parents.get(l.target)?.push(l.source);
  }

  // Assign topological column depth.
  const colMap = new Map<string, number>();
  const getCol = (id: string, depth = 0): number => {
    if (colMap.has(id)) return colMap.get(id)!;
    if (depth > nodes.length) return 0;
    const ps = parents.get(id) ?? [];
    const col = ps.length === 0 ? 0 : Math.max(...ps.map((p) => getCol(p, depth + 1))) + 1;
    colMap.set(id, col);
    return col;
  };
  for (const n of nodes) getCol(n.id);

  const maxCol = Math.max(0, ...colMap.values());
  const byCol = new Map<number, SankeyNode[]>();
  for (const n of nodes) {
    const c = colMap.get(n.id) ?? 0;
    const bucket = byCol.get(c) ?? [];
    bucket.push(n);
    byCol.set(c, bucket);
  }

  // Compute uniform vertical scale across columns.
  let scale = Infinity;
  for (const colNodes of byCol.values()) {
    const sum = colNodes.reduce((acc, n) => acc + Math.max(incoming.get(n.id) ?? 0, outgoing.get(n.id) ?? 0, 1), 0);
    const avail = Math.max(24, height - nodeGap * Math.max(0, colNodes.length - 1));
    scale = Math.min(scale, avail / Math.max(1, sum));
  }
  if (!Number.isFinite(scale)) scale = 1;

  const colStep = maxCol > 0 ? (width - nodeWidth) / maxCol : 0;
  const positioned = new Map<string, LayoutNode>();

  nodes.forEach((n, idx) => {
    const col = colMap.get(n.id) ?? 0;
    const val = Math.max(incoming.get(n.id) ?? 0, outgoing.get(n.id) ?? 0);
    positioned.set(n.id, {
      ...n,
      col,
      value: val,
      x: col * colStep,
      y: 0,
      h: Math.max(6, val * scale),
      color: getSeriesColor(idx, n.color),
    });
  });

  for (const colNodes of byCol.values()) {
    const totalH = colNodes.reduce((acc, n) => acc + positioned.get(n.id)!.h, 0) + nodeGap * Math.max(0, colNodes.length - 1);
    let cursor = Math.max(0, (height - totalH) / 2);
    for (const n of colNodes) {
      const ln = positioned.get(n.id)!;
      ln.y = cursor;
      cursor += ln.h + nodeGap;
    }
  }

  const srcCursor = new Map<string, number>();
  const dstCursor = new Map<string, number>();
  const layoutLinks: LayoutLink[] = validLinks.map((l) => {
    const src = positioned.get(l.source)!;
    const dst = positioned.get(l.target)!;
    const thickness = Math.max(2, l.value * scale);
    const sOff = srcCursor.get(l.source) ?? 0;
    const dOff = dstCursor.get(l.target) ?? 0;
    srcCursor.set(l.source, sOff + thickness);
    dstCursor.set(l.target, dOff + thickness);
    return {
      ...l,
      sx: src.x + nodeWidth,
      tx: dst.x,
      sy: src.y + sOff + thickness / 2,
      ty: dst.y + dOff + thickness / 2,
      thickness,
      sourceLabel: src.label,
      targetLabel: dst.label,
      sourceColor: src.color,
      targetColor: dst.color,
    };
  });

  return { nodes: [...positioned.values()], links: layoutLinks, maxCol };
}

export function SankeyChart({
  nodes,
  links,
  format = "compact",
  height = 220,
  label = "Sankey diagram",
  nodeWidth = 10,
  nodeGap = 12,
  loading = false,
  emptyMessage,
  className,
  ...props
}: SankeyChartProps) {
  const uid = useId().replace(/:/g, "");
  const reduced = useReducedMotion();
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: links.length });

  const activeLink = activeIndex != null ? links[activeIndex] : undefined;
  const activeSrc = activeLink ? nodes.find((n) => n.id === activeLink.source)?.label ?? activeLink.source : "";
  const activeDst = activeLink ? nodes.find((n) => n.id === activeLink.target)?.label ?? activeLink.target : "";
  const announcement = activeLink ? `${activeSrc} to ${activeDst}: ${formatChartValue(activeLink.value, format)}` : "";

  const totalFlow = links.reduce((sum, l) => sum + Math.max(0, l.value), 0);
  const summary =
    links.length > 0
      ? `${label}. ${nodes.length} nodes and ${links.length} flows totaling ${formatChartValue(totalFlow, format)}.`
      : `${label}. No flows available.`;

  return (
    <ChartFrame
      data-slot="sankey-chart"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={nodes.length === 0 || links.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      {...props}
    >
      {({ width, height: h }) => {
        const padX = 4;
        const padY = 8;
        const innerW = Math.max(60, width - padX * 2);
        const innerH = Math.max(40, h - padY * 2);
        const layout = computeSankeyLayout(nodes, links, innerW, innerH, nodeWidth, nodeGap);
        const currentLink = activeIndex != null ? layout.links[activeIndex] : undefined;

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
              <defs>
                {layout.links.map((lk, i) => (
                  <linearGradient key={i} id={`${uid}-flow-${i}`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={lk.sourceColor} />
                    <stop offset="100%" stopColor={lk.targetColor} />
                  </linearGradient>
                ))}
              </defs>

              <g transform={`translate(${padX},${padY})`}>
                {layout.links.map((lk, i) => {
                  const midX = (lk.sx + lk.tx) / 2;
                  const pathD = `M ${lk.sx} ${lk.sy} C ${midX} ${lk.sy}, ${midX} ${lk.ty}, ${lk.tx} ${lk.ty}`;
                  const isActive = activeIndex === i;
                  const isDimmed = activeIndex != null && !isActive;
                  return (
                    <motion.path
                      key={`${lk.source}-${lk.target}-${i}`}
                      d={pathD}
                      fill="none"
                      stroke={`url(#${uid}-flow-${i})`}
                      strokeWidth={lk.thickness}
                      strokeOpacity={isActive ? 0.62 : isDimmed ? 0.1 : 0.28}
                      onPointerEnter={() => setActiveIndex(i)}
                      style={{ transition: "stroke-opacity 150ms ease", cursor: "pointer" }}
                      initial={reduced ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={reduced ? instant : { duration: 0.4, delay: Math.min(0.2, i * 0.02) }}
                    />
                  );
                })}

                {layout.nodes.map((node) => {
                  const isRight = node.col === layout.maxCol && layout.maxCol > 0;
                  const labelX = isRight ? node.x - 6 : node.x + nodeWidth + 6;
                  const anchor = isRight ? "end" : "start";
                  const maxChars = width < 320 ? 9 : 14;
                  return (
                    <g key={node.id}>
                      <rect x={node.x} y={node.y} width={nodeWidth} height={node.h} rx={3} fill={node.color} />
                      <text
                        x={labelX}
                        y={node.y + node.h / 2}
                        dy="0.35em"
                        textAnchor={anchor}
                        fontSize={11}
                        fontWeight={500}
                        fill="var(--foreground)"
                      >
                        {truncateLabel(node.label, maxChars)}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>

            <ChartTooltip
              open={currentLink != null}
              x={currentLink ? padX + (currentLink.sx + currentLink.tx) / 2 : 0}
              y={currentLink ? Math.min(h - 72, Math.max(8, padY + (currentLink.sy + currentLink.ty) / 2 - 24)) : 10}
              containerWidth={width}
              title={currentLink ? `${currentLink.sourceLabel} → ${currentLink.targetLabel}` : ""}
              entries={
                currentLink
                  ? [
                      {
                        key: "flow",
                        label: "Flow",
                        value: formatChartValue(currentLink.value, format),
                        color: currentLink.sourceColor,
                      },
                    ]
                  : []
              }
            />
          </div>
        );
      }}
    </ChartFrame>
  );
}
