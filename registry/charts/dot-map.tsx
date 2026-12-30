"use client";

import { motion, useReducedMotion } from "motion/react";
import { useMemo, type ComponentProps } from "react";
import { useChartInteraction } from "@/hooks/use-chart-interaction";
import { ChartFrame, ChartTooltip } from "@/lib/chart-frame";
import { formatChartValue, getSeriesColor, type ChartFormat } from "@/lib/chart-utils";
import { isLand, type GeoMarker } from "@/lib/chart-world";
import { instant, motionPresets } from "@/lib/motion";

export type DotMapProps = Omit<ComponentProps<"figure">, "children"> & {
  markers: readonly GeoMarker[];
  format?: ChartFormat;
  metricLabel?: string;
  height?: number;
  label?: string;
  loading?: boolean;
};

/** Schematic world dot-grid map with interactive regional markers. */
export function DotMap({
  markers,
  format = "compact",
  metricLabel = "Traffic",
  height = 204,
  label = "World dot map",
  loading = false,
  className,
  ...props
}: DotMapProps) {
  const reduced = useReducedMotion();
  const { activeIndex, setActiveIndex, onKeyDown, onFocus, onBlur } = useChartInteraction({ count: markers.length });

  // Precompute schematic equirectangular land grid (58 cols x 27 rows).
  const cols = 58;
  const rows = 27;
  const gridDots = useMemo(() => {
    const out: { col: number; row: number }[] = [];
    for (let r = 0; r < rows; r++) {
      const lat = 78 - (r / (rows - 1)) * 134; // +78 to -56 deg
      for (let c = 0; c < cols; c++) {
        const lon = -170 + (c / (cols - 1)) * 345; // -170 to +175 deg
        if (isLand(lon, lat)) {
          out.push({ col: c, row: r });
        }
      }
    }
    return out;
  }, []);

  const active = activeIndex != null ? markers[activeIndex] : undefined;
  const announcement = active
    ? `${active.label}${active.value != null ? `: ${formatChartValue(active.value, format)}` : ""}`
    : "";

  const summary =
    markers.length > 0
      ? `${label}. ${markers.length} regional markers: ${markers
          .slice(0, 5)
          .map((m) => (m.value != null ? `${m.label} ${formatChartValue(m.value, format)}` : m.label))
          .join(", ")}.`
      : `${label}. Schematic world grid.`;

  return (
    <ChartFrame
      data-slot="dot-map"
      label={label}
      summary={summary}
      announcement={announcement}
      height={height}
      loading={loading}
      className={className}
      {...props}
    >
      {({ width, height: h }) => {
        const padX = 8;
        const padY = 10;
        const innerW = Math.max(80, width - padX * 2);
        const innerH = Math.max(60, h - padY * 2);
        const aspect = cols / rows;
        let mapW = innerW;
        let mapH = mapW / aspect;
        if (mapH > innerH) {
          mapH = innerH;
          mapW = mapH * aspect;
        }
        const ox = padX + (innerW - mapW) / 2;
        const oy = padY + (innerH - mapH) / 2;

        const project = (lon: number, lat: number) => ({
          x: ox + ((lon + 170) / 345) * mapW,
          y: oy + ((78 - lat) / 134) * mapH,
        });

        const dotR = Math.max(1.15, Math.min(2.1, mapW / cols / 3.1));
        const activePt = active ? project(active.lon, active.lat) : null;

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
              {/* Land dot matrix */}
              <g aria-hidden="true">
                {gridDots.map((d, i) => (
                  <circle
                    key={i}
                    cx={ox + (d.col / (cols - 1)) * mapW}
                    cy={oy + (d.row / (rows - 1)) * mapH}
                    r={dotR}
                    fill="var(--muted-foreground)"
                    opacity={0.34}
                  />
                ))}
              </g>

              {/* Regional markers */}
              {markers.map((m, i) => {
                const pt = project(m.lon, m.lat);
                const color = m.color ?? getSeriesColor(0);
                const isActive = activeIndex === i;
                const dimmed = activeIndex != null && !isActive;

                return (
                  <motion.g
                    key={m.id}
                    onPointerEnter={() => setActiveIndex(i)}
                    style={{ opacity: dimmed ? 0.35 : 1, transition: "opacity 150ms ease", cursor: "pointer" }}
                    initial={reduced ? false : { opacity: 0, scale: 0 }}
                    animate={{ opacity: dimmed ? 0.35 : 1, scale: 1 }}
                    transition={reduced ? instant : { ...motionPresets.bounce, delay: i * 0.05 }}
                  >
                    <circle cx={pt.x} cy={pt.y} r={isActive ? 10 : 7.5} fill={color} fillOpacity={0.2} />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 4.4 : 3.4}
                      fill={color}
                      stroke="var(--card)"
                      strokeWidth={1.6}
                    />
                  </motion.g>
                );
              })}
            </svg>

            <ChartTooltip
              open={active != null && activePt != null}
              x={activePt?.x ?? 0}
              y={activePt ? Math.min(h - 72, Math.max(8, activePt.y - 26)) : 10}
              containerWidth={width}
              title={active?.label ?? ""}
              entries={
                active
                  ? [
                      {
                        key: active.id,
                        label: metricLabel,
                        value: active.value != null ? formatChartValue(active.value, format) : "Active",
                        color: active.color ?? getSeriesColor(0),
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
