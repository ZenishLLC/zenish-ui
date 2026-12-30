"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartLegend, ChartTooltip } from "@/lib/chart-frame";
import { getSeriesColor, mixColor, truncateLabel, type ChartSeries } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type NetworkNode = {
  id: string;
  label: string;
  group?: string;
  weight?: number;
};

export type NetworkEdge = {
  source: string;
  target: string;
  weight?: number;
};

export type NetworkGraphProps = Omit<ComponentProps<"figure">, "children"> & {
  nodes: readonly NetworkNode[];
  edges: readonly NetworkEdge[];
  groups?: readonly ChartSeries[];
  height?: number;
  label?: string;
  showLegend?: boolean;
  loading?: boolean;
  emptyMessage?: string;
};

type PositionedNode = NetworkNode & {
  x: number;
  y: number;
  r: number;
  degree: number;
  color: string;
};

/** Deterministic spring-electrical layout (identical across SSR and client). */
function layoutNetwork(
  nodes: readonly NetworkNode[],
  edges: readonly NetworkEdge[],
  width: number,
  height: number,
  colorMap: Map<string, string>,
): PositionedNode[] {
  const n = nodes.length;
  if (n === 0) return [];
  const pad = 28;
  const cx = width / 2;
  const cy = height / 2;
  const rx = Math.max(24, width / 2 - pad);
  const ry = Math.max(24, height / 2 - pad);

  const degrees = new Map<string, number>();
  for (const e of edges) {
    degrees.set(e.source, (degrees.get(e.source) ?? 0) + 1);
    degrees.set(e.target, (degrees.get(e.target) ?? 0) + 1);
  }

  const pos = nodes.map((node, i) => {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    const deg = degrees.get(node.id) ?? 0;
    return {
      ...node,
      x: cx + Math.cos(angle) * rx * 0.72,
      y: cy + Math.sin(angle) * ry * 0.72,
      r: Math.max(5.5, Math.min(11, 5 + (node.weight ?? deg) * 0.9)),
      degree: deg,
      color: colorMap.get(node.group ?? "default") ?? getSeriesColor(i),
    };
  });

  const idxById = new Map(pos.map((p, i) => [p.id, i]));
  const ideal = Math.sqrt((width * height) / Math.max(1, n)) * 0.58;

  for (let iter = 0; iter < 55; iter++) {
    const fx = Array.from({ length: n }, () => 0);
    const fy = Array.from({ length: n }, () => 0);
    const temp = (1 - iter / 60) * 14;

    // Pairwise repulsion
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = pos[i]!.x - pos[j]!.x;
        const dy = pos[i]!.y - pos[j]!.y;
        const dist = Math.max(8, Math.hypot(dx, dy));
        const force = (ideal * ideal) / (dist * 1.4);
        const ux = dx / dist;
        const uy = dy / dist;
        fx[i]! += ux * force;
        fy[i]! += uy * force;
        fx[j]! -= ux * force;
        fy[j]! -= uy * force;
      }
    }

    // Edge spring attraction
    for (const e of edges) {
      const si = idxById.get(e.source);
      const ti = idxById.get(e.target);
      if (si == null || ti == null) continue;
      const dx = pos[ti]!.x - pos[si]!.x;
      const dy = pos[ti]!.y - pos[si]!.y;
      const dist = Math.max(6, Math.hypot(dx, dy));
      const force = (dist * dist) / Math.max(20, ideal * 1.3);
      const ux = dx / dist;
      const uy = dy / dist;
      fx[si]! += ux * force;
      fy[si]! += uy * force;
      fx[ti]! -= ux * force;
      fy[ti]! -= uy * force;
    }

    // Gentle centering gravity
    for (let i = 0; i < n; i++) {
      fx[i]! += (cx - pos[i]!.x) * 0.08;
      fy[i]! += (cy - pos[i]!.y) * 0.08;
      const mag = Math.hypot(fx[i]!, fy[i]!) || 1;
      const step = Math.min(temp, mag * 0.12);
      pos[i]!.x = Math.max(pad, Math.min(width - pad, pos[i]!.x + (fx[i]! / mag) * step));
      pos[i]!.y = Math.max(pad, Math.min(height - pad - 12, pos[i]!.y + (fy[i]! / mag) * step));
    }
  }

  return pos;
}

export function NetworkGraph({
  nodes,
  edges,
  groups,
  height = 220,
  label = "Network graph",
  showLegend = true,
  loading = false,
  emptyMessage,
  className,
  ...props
}: NetworkGraphProps) {
  const reduced = useReducedMotion();
  const resolvedGroups: readonly ChartSeries[] =
    groups && groups.length > 0
      ? groups
      : [...new Set(nodes.map((n) => n.group ?? "default"))].map((k) => ({
          key: k,
          label: k === "default" ? label : k,
        }));

  const colorMap = new Map(resolvedGroups.map((g, i) => [g.key, getSeriesColor(i, g.color)]));
  const { activeIndex, setActiveIndex, hoveredSeries, setHoveredSeries, onKeyDown, onFocus, onBlur } =
    useChartInteraction({ count: nodes.length });

  const activeNode = activeIndex != null ? nodes[activeIndex] : undefined;
  const neighbors = new Set<string>();
  if (activeNode) {
    neighbors.add(activeNode.id);
    for (const e of edges) {
      if (e.source === activeNode.id) neighbors.add(e.target);
      if (e.target === activeNode.id) neighbors.add(e.source);
    }
  }

  const announcement = activeNode
    ? `${activeNode.label}: ${Math.max(0, neighbors.size - 1)} connected nodes`
    : "";

  const summary =
    nodes.length > 0
      ? `${label}. ${nodes.length} nodes and ${edges.length} connections.`
      : `${label}. No graph nodes available.`;

  return (
    <ChartFrame
      data-slot="network-graph"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      empty={nodes.length === 0}
      emptyMessage={emptyMessage}
      className={className}
      legend={
        showLegend && resolvedGroups.length > 1 ? (
          <ChartLegend series={resolvedGroups} hoveredSeries={hoveredSeries} onHoverSeries={setHoveredSeries} />
        ) : undefined
      }
      {...props}
    >
      {({ width, height: h }) => {
        const positioned = layoutNetwork(nodes, edges, width, h, colorMap);
        const byId = new Map(positioned.map((p) => [p.id, p]));
        const activePos = activeIndex != null ? positioned[activeIndex] : undefined;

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
              {edges.map((e, i) => {
                const s = byId.get(e.source);
                const t = byId.get(e.target);
                if (!s || !t) return null;
                const related = !activeNode || e.source === activeNode.id || e.target === activeNode.id;
                return (
                  <line
                    key={`${e.source}-${e.target}-${i}`}
                    x1={s.x}
                    y1={s.y}
                    x2={t.x}
                    y2={t.y}
                    stroke={activeNode && related ? activePos?.color ?? "var(--brand)" : "var(--input)"}
                    strokeWidth={activeNode && related ? 1.65 : 1.1}
                    strokeOpacity={related ? 0.85 : 0.16}
                    style={{ transition: "stroke-opacity 150ms ease" }}
                  />
                );
              })}

              {positioned.map((node, i) => {
                const isActive = activeIndex === i;
                const isNeighbor = !activeNode || neighbors.has(node.id);
                const groupDimmed = hoveredSeries != null && (node.group ?? "default") !== hoveredSeries;
                const dimmed = !isNeighbor || groupDimmed;

                return (
                  <motion.g
                    key={node.id}
                    onPointerEnter={() => setActiveIndex(i)}
                    style={{ opacity: dimmed ? 0.22 : 1, transition: "opacity 150ms ease", cursor: "pointer" }}
                    initial={reduced ? false : { opacity: 0, scale: 0.7 }}
                    animate={{ opacity: dimmed ? 0.22 : 1, scale: 1 }}
                    transition={reduced ? instant : { ...motionPresets.snap, delay: Math.min(0.24, i * 0.025) }}
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isActive ? node.r + 4 : node.r + 2.5}
                      fill={mixColor(node.color, 18)}
                    />
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isActive ? node.r + 1.5 : node.r}
                      fill={node.color}
                      stroke="var(--card)"
                      strokeWidth={1.6}
                    />
                    <text
                      x={node.x}
                      y={node.y + node.r + 12}
                      textAnchor="middle"
                      fontSize={11}
                      fontWeight={isActive ? 600 : 400}
                      fill={isActive ? "var(--foreground)" : "var(--muted-foreground)"}
                    >
                      {truncateLabel(node.label, width < 300 ? 7 : 11)}
                    </text>
                  </motion.g>
                );
              })}
            </svg>

            <ChartTooltip
              open={activePos != null}
              x={activePos?.x ?? 0}
              y={activePos ? Math.min(h - 76, Math.max(8, activePos.y - 26)) : 10}
              containerWidth={width}
              title={activePos?.label ?? ""}
              entries={
                activePos
                  ? [
                      ...(activePos.group
                        ? [{ key: "grp", label: "Group", value: activePos.group, color: activePos.color }]
                        : []),
                      {
                        key: "deg",
                        label: "Connections",
                        value: String(activePos.degree),
                        color: activePos.color,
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
