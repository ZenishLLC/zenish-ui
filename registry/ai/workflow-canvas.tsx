"use client";

import { MaximizeIcon, MinusIcon, PlusIcon } from "lucide-react";
import { useEffect, useRef, useState, type ComponentProps, type PointerEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export type WorkflowNode = { id: string; x: number; y: number; title: string; detail?: string; icon?: ReactNode; state?: "idle" | "running" | "done" | "failed" };
export type WorkflowEdge = { from: string; to: string; label?: string };
export type WorkflowCanvasProps = Omit<ComponentProps<"div">, "onSelect" | "onChange"> & {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  /** Called with moved positions, snapped to the grid. */
  onNodesChange?: (nodes: WorkflowNode[]) => void;
  /** Called when a line is drawn from one node to another. */
  onConnect?: (edge: WorkflowEdge) => void;
  onSelect?: (id: string | null) => void;
  /** Removes the selected node with Delete. */
  onDelete?: (id: string) => void;
  label?: string;
};

const W = 200;
const H = 64;
const snap = (n: number) => Math.round(n / 10) * 10;
const curve = (x1: number, y1: number, x2: number, y2: number) => {
  const pull = Math.max(36, Math.abs(x2 - x1) * 0.5);
  return `M${x1} ${y1}C${x1 + pull} ${y1} ${x2 - pull} ${y2} ${x2} ${y2}`;
};
const states = { idle: "bg-foreground/25", running: "bg-brand", done: "bg-success", failed: "bg-destructive" };

/** Drag nodes, pan the background, zoom with the wheel, and draw lines from the dot on the right. Arrow keys move a focused node. */
export function WorkflowCanvas({ nodes, edges, onNodesChange, onConnect, onSelect, onDelete, label = "Workflow", className, ...props }: WorkflowCanvasProps) {
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 });
  const [picked, setPicked] = useState<string | null>(null);
  const [line, setLine] = useState<{ from: string; x: number; y: number }>();
  const [drag, setDrag] = useState<{ id: string; x: number; y: number }>();
  const grip = useRef<{ kind: "pan" | "node" | "line"; id?: string; x: number; y: number; ox: number; oy: number }>(undefined);
  const place = (node: WorkflowNode) => (drag?.id === node.id ? { ...node, x: drag.x, y: drag.y } : node);
  const byId = new Map(nodes.map((node) => [node.id, place(node)]));
  const select = (id: string | null) => {
    setPicked(id);
    onSelect?.(id);
  };
  const fit = () => {
    const frame = box.current;
    if (!frame || !nodes.length) return;
    const left = Math.min(...nodes.map((node) => node.x));
    const top = Math.min(...nodes.map((node) => node.y));
    const width = Math.max(...nodes.map((node) => node.x + W)) - left;
    const height = Math.max(...nodes.map((node) => node.y + H)) - top;
    const zoom = Math.max(0.3, Math.min(1, (frame.clientWidth - 48) / width, (frame.clientHeight - 48) / height));
    setView({ zoom, x: (frame.clientWidth - width * zoom) / 2 - left * zoom, y: (frame.clientHeight - height * zoom) / 2 - top * zoom });
  };
  const zoomTo = (next: number, cx = (box.current?.clientWidth ?? 0) / 2, cy = (box.current?.clientHeight ?? 0) / 2) =>
    setView((was) => {
      const zoom = Math.max(0.3, Math.min(1.8, next));
      return { zoom, x: cx - ((cx - was.x) / was.zoom) * zoom, y: cy - ((cy - was.y) / was.zoom) * zoom };
    });
  useEffect(() => {
    fit();
    const node = box.current;
    if (!node) return;
    const wheel = (event: WheelEvent) => {
      // Plain scrolling still moves the page. Pinch or a held key zooms.
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const frame = node.getBoundingClientRect();
      setView((was) => {
        const zoom = Math.max(0.3, Math.min(1.8, was.zoom * Math.exp(-event.deltaY * 0.004)));
        const cx = event.clientX - frame.left;
        const cy = event.clientY - frame.top;
        return { zoom, x: cx - ((cx - was.x) / was.zoom) * zoom, y: cy - ((cy - was.y) / was.zoom) * zoom };
      });
    };
    node.addEventListener("wheel", wheel, { passive: false });
    const observer = new ResizeObserver(fit);
    observer.observe(node);
    return () => {
      node.removeEventListener("wheel", wheel);
      observer.disconnect();
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const local = (event: PointerEvent) => {
    const frame = box.current!.getBoundingClientRect();
    return { x: (event.clientX - frame.left - view.x) / view.zoom, y: (event.clientY - frame.top - view.y) / view.zoom };
  };
  const onDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button || (event.target as HTMLElement).closest("[data-controls]")) return;
    const target = event.target as HTMLElement;
    const id = target.closest<HTMLElement>("[data-node]")?.dataset.node;
    const at = local(event);
    const node = id ? byId.get(id) : undefined;
    event.currentTarget.setPointerCapture(event.pointerId);
    if (node && target.closest("[data-port]")) {
      grip.current = { kind: "line", id, x: at.x, y: at.y, ox: 0, oy: 0 };
      setLine({ from: node.id, ...at });
    } else if (node) grip.current = { kind: "node", id, x: at.x, y: at.y, ox: node.x, oy: node.y };
    else grip.current = { kind: "pan", x: event.clientX, y: event.clientY, ox: view.x, oy: view.y };
    select(id ?? null);
  };
  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const held = grip.current;
    if (!held) return;
    if (held.kind === "pan") return setView((was) => ({ ...was, x: held.ox + event.clientX - held.x, y: held.oy + event.clientY - held.y }));
    const at = local(event);
    if (held.kind === "line") setLine({ from: held.id!, ...at });
    else if (onNodesChange) setDrag({ id: held.id!, x: snap(held.ox + at.x - held.x), y: snap(held.oy + at.y - held.y) });
  };
  const onUp = (event: PointerEvent<HTMLDivElement>) => {
    const held = grip.current;
    grip.current = undefined;
    if (held?.kind === "node" && drag) onNodesChange?.(nodes.map((node) => (node.id === drag.id ? { ...node, x: drag.x, y: drag.y } : node)));
    if (held?.kind === "line") {
      const at = local(event);
      const to = [...byId.values()].find((node) => at.x > node.x - 16 && at.x < node.x + W + 16 && at.y > node.y - 12 && at.y < node.y + H + 12);
      if (to && to.id !== held.id && !edges.some((edge) => edge.from === held.id && edge.to === to.id)) onConnect?.({ from: held.id!, to: to.id });
    }
    setDrag(undefined);
    setLine(undefined);
  };
  const start = line && byId.get(line.from);
  return (
    <div
      ref={box}
      role="group"
      aria-label={label}
      data-slot="workflow-canvas"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      className={cn("relative h-88 w-full touch-none cursor-grab overflow-hidden rounded-2xl border border-border bg-tray select-none active:cursor-grabbing", className)}
      style={{ backgroundImage: "radial-gradient(color-mix(in oklab, var(--foreground) 16%, transparent) 1px, transparent 1px)", backgroundSize: `${20 * view.zoom}px ${20 * view.zoom}px`, backgroundPosition: `${view.x}px ${view.y}px` }}
      {...props}
    >
      <div dir="ltr" className="absolute top-0 left-0 origin-top-left" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }}>
        <svg aria-hidden className="absolute size-px overflow-visible fill-none">
          {edges.map((edge) => {
            const a = byId.get(edge.from);
            const b = byId.get(edge.to);
            if (!a || !b) return null;
            const d = curve(a.x + W, a.y + H / 2, b.x, b.y + H / 2);
            const live = a.state === "done" && b.state === "running";
            return (
              <g key={`${edge.from}-${edge.to}`}>
                <path d={d} strokeWidth="1.75" className={cn("transition-colors", picked === edge.from || picked === edge.to ? "stroke-brand" : "stroke-foreground/25")} />
                {live ? <path d={d} strokeWidth="1.75" strokeDasharray="5 9" className="animate-[workflow-run_0.7s_linear_infinite] stroke-brand" /> : null}
                {edge.label ? <text x={(a.x + W + b.x) / 2} y={(a.y + b.y + H) / 2 - 7} textAnchor="middle" className="fill-muted-foreground stroke-tray text-[11px] [paint-order:stroke]" strokeWidth="4">{edge.label}</text> : null}
              </g>
            );
          })}
          {start && line ? <path d={curve(start.x + W, start.y + H / 2, line.x, line.y)} strokeWidth="1.75" strokeDasharray="4 5" className="stroke-brand" /> : null}
        </svg>
        {nodes.map((raw) => {
          const node = byId.get(raw.id)!;
          const next = edges.filter((edge) => edge.from === node.id).flatMap((edge) => byId.get(edge.to)?.title ?? []);
          return (
            <div
              key={node.id}
              data-node={node.id}
              role="button"
              tabIndex={0}
              aria-pressed={picked === node.id}
              aria-description={next.length ? `Leads to ${next.join(" and ")}` : undefined}
              onFocus={() => picked !== node.id && select(node.id)}
              onKeyDown={(event) => {
                const by = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[event.key];
                if (by && onNodesChange) onNodesChange(nodes.map((entry) => (entry.id === node.id ? { ...entry, x: entry.x + by[0]!, y: entry.y + by[1]! } : entry)));
                else if ((event.key === "Delete" || event.key === "Backspace") && onDelete) onDelete(node.id);
                else return;
                event.preventDefault();
              }}
              className={cn("group/node absolute flex items-center gap-2.5 rounded-2xl border bg-card px-3 shadow-sm transition-[box-shadow,border-color] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", picked === node.id ? "border-brand shadow-md" : "border-border", drag?.id === node.id && "z-1 shadow-lg")}
              style={{ left: node.x, top: node.y, width: W, height: H }}
            >
              <span aria-hidden className="absolute top-1/2 -left-[5px] size-2.5 -translate-y-1/2 rounded-full border-2 border-card bg-foreground/35" />
              {node.icon ? <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-foreground/6 text-muted-foreground [&_svg]:size-4.5">{node.icon}</span> : null}
              <span className="min-w-0 flex-1 text-[13px]/4.5">
                <span className="block truncate font-medium">{node.title}</span>
                {node.detail ? <span className="block truncate text-xs text-muted-foreground">{node.detail}</span> : null}
              </span>
              {node.state && node.state !== "idle" ? <span className="sr-only">{node.state}</span> : null}
              {node.state === "running" ? <Spinner aria-hidden className="size-3.5 text-brand" /> : node.state ? <span aria-hidden className={cn("size-2 rounded-full", states[node.state])} /> : null}
              {onConnect ? <span data-port aria-hidden className="absolute top-1/2 -right-2.5 grid size-5 -translate-y-1/2 cursor-crosshair place-items-center"><span className="size-2.5 rounded-full border-2 border-card bg-foreground/35 transition-[scale,background-color] group-hover/node:scale-140 group-hover/node:bg-brand" /></span> : null}
            </div>
          );
        })}
      </div>
      <div data-controls className="absolute end-2.5 bottom-2.5 flex rounded-xl border border-border bg-card p-0.5 shadow-sm">
        <Button size="icon-sm" variant="ghost" aria-label="Zoom out" onClick={() => zoomTo(view.zoom / 1.25)}><MinusIcon /></Button>
        <Button size="icon-sm" variant="ghost" aria-label="Zoom in" onClick={() => zoomTo(view.zoom * 1.25)}><PlusIcon /></Button>
        <Button size="icon-sm" variant="ghost" aria-label="Fit to view" onClick={fit}><MaximizeIcon /></Button>
      </div>
      <style href="zenish-workflow" precedence="default">{"@keyframes workflow-run{to{stroke-dashoffset:-14}}"}</style>
    </div>
  );
}
