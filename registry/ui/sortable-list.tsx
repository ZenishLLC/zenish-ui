"use client";

import { GripVerticalIcon } from "lucide-react";
import { Reorder, useDragControls, useReducedMotion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type SortableListProps<Item> = {
  items: Item[];
  getId: (item: Item) => string;
  /** Plain name for the handle and for spoken updates. */
  getLabel: (item: Item) => string;
  onReorder: (items: Item[]) => void;
  children: (item: Item) => ReactNode;
  className?: string;
};

/** Drag by the handle, or focus it and use the arrow keys. */
export function SortableList<Item>({ items, getId, getLabel, onReorder, children, className }: SortableListProps<Item>) {
  const [said, setSaid] = useState("");
  const byId = new Map(items.map((item) => [getId(item), item]));
  const move = (id: string, by: number) => {
    const from = items.findIndex((item) => getId(item) === id);
    const to = from + by;
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item!);
    onReorder(next);
    setSaid(`${getLabel(item!)} moved to position ${to + 1} of ${items.length}`);
  };
  return (
    <>
      <Reorder.Group axis="y" values={items.map(getId)} onReorder={(ids: string[]) => onReorder(ids.map((id) => byId.get(id)!))} data-slot="sortable-list" className={cn("flex w-full flex-col gap-1.5", className)}>
        {items.map((item) => (
          <Row key={getId(item)} id={getId(item)} label={getLabel(item)} onMove={(by) => move(getId(item), by)}>
            {children(item)}
          </Row>
        ))}
      </Reorder.Group>
      <span role="status" className="sr-only">
        {said}
      </span>
    </>
  );
}

function Row({ id, label, onMove, children }: { id: string; label: string; onMove: (by: number) => void; children: ReactNode }) {
  const controls = useDragControls();
  const reduce = useReducedMotion();
  const [held, setHeld] = useState(false);
  const handle = useRef<HTMLButtonElement>(null);
  return (
    <Reorder.Item
      value={id}
      dragListener={false}
      dragControls={controls}
      transition={reduce ? instant : motionPresets.glide}
      onDragStart={() => setHeld(true)}
      onDragEnd={() => setHeld(false)}
      className={cn("relative flex items-center gap-2 rounded-xl border border-border bg-card py-2 ps-1.5 pe-3 text-sm transition-[box-shadow,scale] duration-200 ease-out select-none", held ? "z-1 scale-[1.02] shadow-lg" : "shadow-xs")}
    >
      <button
        ref={handle}
        type="button"
        aria-label={`Reorder ${label}`}
        aria-description="Use the up and down arrow keys"
        onPointerDown={(event) => controls.start(event)}
        onKeyDown={(event) => {
          const by = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
          if (!by) return;
          event.preventDefault();
          onMove(by);
          requestAnimationFrame(() => handle.current?.focus());
        }}
        className="grid h-7 w-5 shrink-0 cursor-grab touch-none place-items-center rounded-md text-muted-foreground/70 outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring active:cursor-grabbing"
      >
        <GripVerticalIcon className="size-4" />
      </button>
      <div className="min-w-0 flex-1">{children}</div>
    </Reorder.Item>
  );
}
