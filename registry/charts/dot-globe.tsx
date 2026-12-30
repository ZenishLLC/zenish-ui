"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { ChartFrame } from "@/lib/chart-frame";
import { formatChartValue, type ChartFormat } from "@/lib/chart-utils";
import { isLand, type GeoMarker } from "@/lib/chart-world";

export type GlobeArc = {
  from: string;
  to: string;
};

export type DotGlobeProps = Omit<ComponentProps<"figure">, "children"> & {
  markers?: readonly GeoMarker[];
  arcs?: readonly GlobeArc[];
  format?: ChartFormat;
  height?: number;
  label?: string;
  /** Initial central longitude in degrees. */
  initialLon?: number;
  /** Initial tilt latitude in degrees. */
  initialLat?: number;
  autoRotate?: boolean;
  loading?: boolean;
};

type LandDot = { x: number; y: number; z: number };

function toUnitVec(lonDeg: number, latDeg: number): LandDot {
  const lon = (lonDeg * Math.PI) / 180;
  const lat = (latDeg * Math.PI) / 180;
  const cosLat = Math.cos(lat);
  return {
    x: cosLat * Math.sin(lon),
    y: Math.sin(lat),
    z: cosLat * Math.cos(lon),
  };
}

function rotatePoint(p: LandDot, lonRad: number, latRad: number): LandDot {
  // Rotate around Y by -lonRad, then around X by latRad.
  const cosY = Math.cos(-lonRad);
  const sinY = Math.sin(-lonRad);
  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;
  const cosX = Math.cos(latRad);
  const sinX = Math.sin(latRad);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;
  return { x: x1, y: y2, z: z2 };
}

/** Orthographic canvas dot-matrix globe with drag rotation, arcs and marker pins. */
export function DotGlobe({
  markers = [],
  arcs = [],
  format = "compact",
  height = 224,
  label = "Interactive world globe",
  initialLon = -25,
  initialLat = 20,
  autoRotate = true,
  loading = false,
  className,
  ...props
}: DotGlobeProps) {
  const reduced = useReducedMotion();
  const [rot, setRot] = useState({ lon: initialLon, lat: initialLat });
  const dragRef = useRef<null | { x: number; y: number; lon: number; lat: number }>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Precompute Fibonacci-sphere land dots once (deterministic, zero Math.random).
  const landDots = useMemo(() => {
    const dots: LandDot[] = [];
    const total = 2200;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < total; i++) {
      const y = 1 - (i / (total - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const lat = (Math.asin(y) * 180) / Math.PI;
      const lon = (Math.atan2(x, z) * 180) / Math.PI;
      if (isLand(lon, lat)) {
        dots.push({ x, y, z });
      }
    }
    return dots;
  }, []);

  useEffect(() => {
    if (!autoRotate || reduced) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      if (!dragRef.current) {
        setRot((prev) => ({ ...prev, lon: prev.lon + dt * 0.008 }));
      }
      raf = window.requestAnimationFrame(step);
    };
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [autoRotate, reduced]);

  const summary =
    markers.length > 0
      ? `${label}. ${markers.length} highlighted locations: ${markers
          .slice(0, 4)
          .map((m) => (m.value != null ? `${m.label} (${formatChartValue(m.value, format)})` : m.label))
          .join(", ")}.`
      : `${label}. Drag or use arrow keys to rotate.`;

  return (
    <ChartFrame
      data-slot="dot-globe"
      label={label}
      summary={summary}
      height={height}
      loading={loading}
      className={className}
      {...props}
    >
      {({ width, height: h }) => (
        <GlobeCanvas
          canvasRef={canvasRef}
          width={width}
          height={h}
          landDots={landDots}
          markers={markers}
          arcs={arcs}
          rot={rot}
          label={label}
          onRotate={setRot}
          dragRef={dragRef}
        />
      )}
    </ChartFrame>
  );
}

type GlobeCanvasProps = {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  width: number;
  height: number;
  landDots: readonly LandDot[];
  markers: readonly GeoMarker[];
  arcs: readonly GlobeArc[];
  rot: { lon: number; lat: number };
  label: string;
  onRotate: React.Dispatch<React.SetStateAction<{ lon: number; lat: number }>>;
  dragRef: React.MutableRefObject<null | { x: number; y: number; lon: number; lat: number }>;
};

function GlobeCanvas({
  canvasRef,
  width,
  height,
  landDots,
  markers,
  arcs,
  rot,
  label,
  onRotate,
  dragRef,
}: GlobeCanvasProps) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width <= 0 || height <= 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const draw = () => {
      const styles = getComputedStyle(document.documentElement);
      const border = styles.getPropertyValue("--border").trim() || "rgba(128,128,128,0.2)";
      const tray = styles.getPropertyValue("--tray").trim() || "rgba(128,128,128,0.08)";
      const muted = styles.getPropertyValue("--muted-foreground").trim() || "gray";
      const brand = styles.getPropertyValue("--chart-1").trim() || "blue";
      const accent2 = styles.getPropertyValue("--chart-2").trim() || "teal";
      const card = styles.getPropertyValue("--card").trim() || "white";

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.max(48, Math.min(width, height) / 2 - 12);
      const lonRad = (rot.lon * Math.PI) / 180;
      const latRad = (rot.lat * Math.PI) / 180;

      // Globe body and hairline rim
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = tray;
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Land dots (front hemisphere)
      for (const dot of landDots) {
        const p = rotatePoint(dot, lonRad, latRad);
        if (p.z < -0.05) continue;
        const alpha = Math.max(0.12, Math.min(0.82, (p.z + 0.08) * 0.78));
        ctx.fillStyle = muted;
        ctx.globalAlpha = alpha;
        const rDot = 1.15 + p.z * 0.7;
        ctx.beginPath();
        ctx.arc(cx + p.x * radius, cy - p.y * radius, rDot, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Great-circle arcs between markers
      const markerMap = new Map(markers.map((m) => [m.id, m]));
      for (const arc of arcs) {
        const a = markerMap.get(arc.from);
        const b = markerMap.get(arc.to);
        if (!a || !b) continue;
        const va = toUnitVec(a.lon, a.lat);
        const vb = toUnitVec(b.lon, b.lat);

        ctx.beginPath();
        let started = false;
        const steps = 28;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const x = va.x * (1 - t) + vb.x * t;
          const y = va.y * (1 - t) + vb.y * t;
          const z = va.z * (1 - t) + vb.z * t;
          const len = Math.hypot(x, y, z) || 1;
          const lift = 1 + Math.sin(t * Math.PI) * 0.14;
          const rp = rotatePoint({ x: (x / len) * lift, y: (y / len) * lift, z: (z / len) * lift }, lonRad, latRad);
          if (rp.z > 0.02 && Math.hypot(rp.x, rp.y) <= 1.08) {
            const sx = cx + rp.x * radius;
            const sy = cy - rp.y * radius;
            if (!started) {
              ctx.moveTo(sx, sy);
              started = true;
            } else {
              ctx.lineTo(sx, sy);
            }
          } else {
            started = false;
          }
        }
        ctx.strokeStyle = accent2;
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Marker pins
      for (const m of markers) {
        const p = rotatePoint(toUnitVec(m.lon, m.lat), lonRad, latRad);
        if (p.z < 0) continue;
        const sx = cx + p.x * radius;
        const sy = cy - p.y * radius;

        ctx.beginPath();
        ctx.arc(sx, sy, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = brand;
        ctx.globalAlpha = 0.22;
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = brand;
        ctx.fill();
        ctx.strokeStyle = card;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    };

    draw();
    const obs = new MutationObserver(draw);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, [canvasRef, width, height, landDots, markers, arcs, rot]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      tabIndex={0}
      style={{ width, height }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          onRotate((p) => ({ ...p, lon: p.lon - 15 }));
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          onRotate((p) => ({ ...p, lon: p.lon + 15 }));
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          onRotate((p) => ({ ...p, lat: Math.min(60, p.lat + 10) }));
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          onRotate((p) => ({ ...p, lat: Math.max(-60, p.lat - 10) }));
        }
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = { x: e.clientX, y: e.clientY, lon: rot.lon, lat: rot.lat };
      }}
      onPointerMove={(e) => {
        const d = dragRef.current;
        if (!d) return;
        onRotate({
          lon: d.lon - (e.clientX - d.x) * 0.45,
          lat: Math.max(-60, Math.min(60, d.lat + (e.clientY - d.y) * 0.35)),
        });
      }}
      onPointerUp={() => {
        dragRef.current = null;
      }}
      onPointerLeave={() => {
        dragRef.current = null;
      }}
      className="block cursor-grab touch-none rounded-lg outline-none active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    />
  );
}
