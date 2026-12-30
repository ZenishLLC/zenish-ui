"use client";

import { arc as d3Arc } from "d3-shape";
import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps } from "react";
import { ChartFrame } from "@/lib/chart-frame";
import { formatChartValue, type ChartFormat } from "@/lib/chart-utils";
import { instant, motionPresets } from "@/lib/motion";

export type GaugeTone = "brand" | "success" | "warning" | "destructive";

export type GaugeProps = Omit<ComponentProps<"figure">, "children"> & {
  value: number;
  min?: number;
  max?: number;
  target?: number;
  format?: ChartFormat;
  height?: number;
  label?: string;
  caption?: string;
  tone?: GaugeTone;
  /** Arc span in degrees. 180 draws a semicircle; 240 draws an instrument dial. */
  sweepAngle?: number;
  showTicks?: boolean;
  loading?: boolean;
};

const toneColor: Record<GaugeTone, string> = {
  brand: "var(--chart-1)",
  success: "var(--success)",
  warning: "var(--warning)",
  destructive: "var(--destructive)",
};

export function Gauge({
  value,
  min = 0,
  max = 100,
  target,
  format = "percent",
  height = 190,
  label = "Gauge",
  caption,
  tone = "brand",
  sweepAngle = 220,
  showTicks = true,
  loading = false,
  className,
  ...props
}: GaugeProps) {
  const reduced = useReducedMotion();
  const safeSpan = max > min ? max - min : 1;
  const clamped = Math.max(min, Math.min(max, Number.isFinite(value) ? value : min));
  const ratio = (clamped - min) / safeSpan;
  const targetRatio = target != null ? Math.max(0, Math.min(1, (target - min) / safeSpan)) : null;
  const color = toneColor[tone];

  const summary = `${label}: ${formatChartValue(clamped, format)} on a scale from ${formatChartValue(min, format)} to ${formatChartValue(max, format)}${
    target != null ? `, target ${formatChartValue(target, format)}` : ""
  }.`;

  return (
    <ChartFrame
      data-slot="gauge"
      label={label}
      summary={summary}
      height={height}
      loading={loading}
      className={className}
      {...props}
    >
      {({ width, height: h }) => {
        const sweepRad = (sweepAngle * Math.PI) / 180;
        const startAngle = -sweepRad / 2;
        const endAngle = sweepRad / 2;
        const valueAngle = startAngle + sweepRad * ratio;

        const radius = Math.max(46, Math.min(width / 2 - 24, h * 0.54));
        const thickness = Math.max(10, Math.min(15, radius * 0.19));
        const innerR = radius - thickness;
        const cx = width / 2;
        const cy = sweepAngle <= 190 ? h * 0.72 : h * 0.58;

        const trackD =
          d3Arc().cornerRadius(thickness / 2)({
            innerRadius: innerR,
            outerRadius: radius,
            startAngle,
            endAngle,
          }) ?? "";

        const fillD =
          ratio > 0.002
            ? d3Arc().cornerRadius(thickness / 2)({
                innerRadius: innerR,
                outerRadius: radius,
                startAngle,
                endAngle: valueAngle,
              }) ?? ""
            : "";

        // Needle tip coordinates in SVG (d3 angle 0 is 12 o'clock, clockwise).
        const toXY = (angle: number, r: number) => ({
          x: Math.sin(angle) * r,
          y: -Math.cos(angle) * r,
        });

        const tickCount = 5;
        const ticks = Array.from({ length: tickCount }, (_, i) => {
          const t = i / (tickCount - 1);
          const a = startAngle + sweepRad * t;
          const p1 = toXY(a, innerR - 4);
          const p2 = toXY(a, innerR - 9);
          return { p1, p2 };
        });

        const targetMark =
          targetRatio != null
            ? {
                p1: toXY(startAngle + sweepRad * targetRatio, innerR - 3),
                p2: toXY(startAngle + sweepRad * targetRatio, radius + 4),
              }
            : null;

        const minPt = toXY(startAngle, radius + 13);
        const maxPt = toXY(endAngle, radius + 13);
        const tipPt = toXY(valueAngle, innerR + thickness / 2);

        return (
          <svg
            width={width}
            height={h}
            role="meter"
            aria-label={label}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={clamped}
            aria-valuetext={formatChartValue(clamped, format)}
            className="block overflow-visible"
          >
            <g transform={`translate(${cx},${cy})`}>
              <path d={trackD} fill="var(--accent)" />

              {fillD ? (
                <motion.path
                  d={fillD}
                  fill={color}
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={reduced ? instant : { duration: 0.35 }}
                />
              ) : null}

              {showTicks
                ? ticks.map((tk, i) => (
                    <line
                      key={i}
                      x1={tk.p1.x}
                      y1={tk.p1.y}
                      x2={tk.p2.x}
                      y2={tk.p2.y}
                      stroke="var(--border)"
                      strokeWidth={1.25}
                      strokeLinecap="round"
                    />
                  ))
                : null}

              {targetMark ? (
                <line
                  x1={targetMark.p1.x}
                  y1={targetMark.p1.y}
                  x2={targetMark.p2.x}
                  y2={targetMark.p2.y}
                  stroke="var(--foreground)"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              ) : null}

              {/* Precision pointer bead on the arc tip */}
              <motion.circle
                cx={tipPt.x}
                cy={tipPt.y}
                r={thickness * 0.34}
                fill="var(--card)"
                stroke={color}
                strokeWidth={2}
                initial={reduced ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={reduced ? instant : motionPresets.snap}
              />

              <text
                y={-2}
                textAnchor="middle"
                fontSize={radius < 68 ? 20 : 24}
                fontWeight={600}
                fill="var(--foreground)"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {formatChartValue(clamped, format)}
              </text>
              {caption ? (
                <text y={18} textAnchor="middle" fontSize={12} fill="var(--muted-foreground)">
                  {caption}
                </text>
              ) : null}

              <text
                x={minPt.x}
                y={minPt.y + 4}
                textAnchor="middle"
                fontSize={11}
                fill="var(--muted-foreground)"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {formatChartValue(min, format)}
              </text>
              <text
                x={maxPt.x}
                y={maxPt.y + 4}
                textAnchor="middle"
                fontSize={11}
                fill="var(--muted-foreground)"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {formatChartValue(max, format)}
              </text>
            </g>
          </svg>
        );
      }}
    </ChartFrame>
  );
}
