"use client";

import { PauseIcon, PlayIcon } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { ChartFrame } from "@/lib/chart-frame";
import { formatChartValue, type ChartFormat } from "@/lib/chart-utils";

export type RealtimeChartProps = Omit<ComponentProps<"figure">, "children"> & {
  /** Initial buffer of numeric values. */
  initialData: readonly number[];
  /** Optional deterministic generator called on each tick when running. */
  nextValue?: (previous: number, tick: number) => number;
  windowSize?: number;
  intervalMs?: number;
  format?: ChartFormat;
  height?: number;
  label?: string;
  unit?: string;
  /** CSS variable token name (defaults to --chart-1). */
  colorVar?: string;
  /** Start paused when true (or automatically paused under reduced motion). */
  defaultPaused?: boolean;
  loading?: boolean;
};

/** Canvas-backed streaming telemetry chart with live pause/resume and theme-token sync. */
export function RealtimeChart({
  initialData,
  nextValue,
  windowSize = 48,
  intervalMs = 600,
  format = "number",
  height = 200,
  label = "Realtime stream",
  unit,
  colorVar = "--chart-1",
  defaultPaused = false,
  loading = false,
  className,
  ...props
}: RealtimeChartProps) {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(defaultPaused || Boolean(reduced));
  const [buffer, setBuffer] = useState<number[]>(() => initialData.slice(-windowSize));
  const tickRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (paused || reduced || !nextValue) return;
    const id = window.setInterval(() => {
      tickRef.current += 1;
      setBuffer((prev) => {
        const last = prev[prev.length - 1] ?? 0;
        const val = nextValue(last, tickRef.current);
        return [...prev.slice(-(windowSize - 1)), Number.isFinite(val) ? val : last];
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [paused, reduced, nextValue, intervalMs, windowSize]);

  const latest = buffer[buffer.length - 1] ?? 0;
  const minVal = buffer.length ? Math.min(...buffer) : 0;
  const maxVal = buffer.length ? Math.max(...buffer) : 1;
  const summary = `${label}. Latest ${formatChartValue(latest, format)}${unit ? ` ${unit}` : ""}, min ${formatChartValue(minVal, format)}, max ${formatChartValue(maxVal, format)}.`;

  return (
    <ChartFrame
      data-slot="realtime-chart"
      label={label}
      summary={summary}
      height={height}
      loading={loading}
      empty={buffer.length === 0}
      className={className}
      {...props}
    >
      {({ width, height: h }) => (
        <RealtimeCanvas
          canvasRef={canvasRef}
          buffer={buffer}
          width={width}
          height={h}
          colorVar={colorVar}
          format={format}
          latest={latest}
          unit={unit}
          paused={paused || Boolean(reduced)}
          onToggle={() => setPaused((p) => !p)}
          canStream={Boolean(nextValue) && !reduced}
        />
      )}
    </ChartFrame>
  );
}

type RealtimeCanvasProps = {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  buffer: readonly number[];
  width: number;
  height: number;
  colorVar: string;
  format: ChartFormat;
  latest: number;
  unit?: string;
  paused: boolean;
  onToggle: () => void;
  canStream: boolean;
};

function RealtimeCanvas({
  canvasRef,
  buffer,
  width,
  height,
  colorVar,
  format,
  latest,
  unit,
  paused,
  onToggle,
  canStream,
}: RealtimeCanvasProps) {
  const drawH = Math.max(80, height - 34);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width <= 0 || drawH <= 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(drawH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const draw = () => {
      const styles = getComputedStyle(document.documentElement);
      const strokeColor = styles.getPropertyValue(colorVar).trim() || "currentColor";
      const gridColor = styles.getPropertyValue("--border").trim() || "rgba(128,128,128,0.2)";
      const labelColor = styles.getPropertyValue("--muted-foreground").trim() || "gray";
      const cardColor = styles.getPropertyValue("--card").trim() || "white";

      ctx.clearRect(0, 0, width, drawH);

      const pad = { top: 10, right: 10, bottom: 14, left: 42 };
      const innerW = Math.max(20, width - pad.left - pad.right);
      const innerH = Math.max(20, drawH - pad.top - pad.bottom);

      const min = Math.min(...buffer);
      const max = Math.max(...buffer);
      const span = max > min ? max - min : 1;
      const lo = min - span * 0.14;
      const hi = max + span * 0.14;

      const xFor = (i: number) => pad.left + (buffer.length <= 1 ? innerW / 2 : (i / (buffer.length - 1)) * innerW);
      const yFor = (v: number) => pad.top + innerH - ((v - lo) / (hi - lo)) * innerH;

      // Grid lines + Y ticks
      ctx.font = "11px Inter, system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      const ticks = 3;
      for (let t = 0; t <= ticks; t++) {
        const val = lo + ((hi - lo) * t) / ticks;
        const y = yFor(val);
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(pad.left + innerW, y);
        ctx.stroke();

        ctx.fillStyle = labelColor;
        ctx.fillText(formatChartValue(Math.round(val), format), pad.left - 8, y);
      }

      if (buffer.length > 1) {
        // Soft area gradient under curve
        const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + innerH);
        grad.addColorStop(0, strokeColor);
        grad.addColorStop(1, "transparent");

        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.moveTo(xFor(0), pad.top + innerH);
        buffer.forEach((v, i) => ctx.lineTo(xFor(i), yFor(v)));
        ctx.lineTo(xFor(buffer.length - 1), pad.top + innerH);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();

        // Crisp stroke
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 1.85;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.beginPath();
        buffer.forEach((v, i) => {
          const x = xFor(i);
          const y = yFor(v);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }

      // Live head dot
      const lastIdx = buffer.length - 1;
      if (lastIdx >= 0) {
        const hx = xFor(lastIdx);
        const hy = yFor(buffer[lastIdx]!);
        ctx.beginPath();
        ctx.arc(hx, hy, 4, 0, Math.PI * 2);
        ctx.fillStyle = strokeColor;
        ctx.fill();
        ctx.strokeStyle = cardColor;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    };

    draw();
    const obs = new MutationObserver(draw);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, [buffer, width, drawH, colorVar, format, canvasRef]);

  return (
    <div className="flex h-full w-full flex-col justify-between gap-2">
      <canvas ref={canvasRef} style={{ width, height: drawH }} className="block rounded-lg" aria-hidden="true" />
      <div className="flex items-center justify-between border-t border-border pt-2 text-xs">
        <div className="flex items-center gap-2 tabular-nums">
          <span
            className="size-2 rounded-full"
            style={{ backgroundColor: paused ? "var(--muted-foreground)" : `var(${colorVar})` }}
            aria-hidden
          />
          <span className="font-semibold text-foreground">
            {formatChartValue(latest, format)}
            {unit ? ` ${unit}` : ""}
          </span>
          <span className="text-muted-foreground">{paused ? "Paused" : "Streaming"}</span>
        </div>

        {canStream ? (
          <button
            type="button"
            aria-label={paused ? "Resume stream" : "Pause stream"}
            onClick={onToggle}
            className="inline-flex h-6 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {paused ? <PlayIcon className="size-3" /> : <PauseIcon className="size-3" />}
            {paused ? "Resume" : "Pause"}
          </button>
        ) : null}
      </div>
    </div>
  );
}
