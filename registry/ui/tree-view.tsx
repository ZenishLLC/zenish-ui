"use client";

import { ChevronRightIcon, FileIcon, FolderIcon, FolderOpenIcon } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type TreeNode = { id: string; label: string; icon?: ReactNode; children?: TreeNode[]; trailing?: ReactNode };
export type TreeViewProps = {
  nodes: TreeNode[];
  defaultExpanded?: string[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string, node: TreeNode) => void;
  className?: string;
  "aria-label": string;
};

type Flat = { node: TreeNode; depth: number; parent?: string; size: number; at: number };

/** Follows the tree keyboard pattern: arrows move and open, Home and End jump, letters search. */
export function TreeView({ nodes, defaultExpanded = [], value, defaultValue = null, onValueChange, className, "aria-label": ariaLabel }: TreeViewProps) {
  const [open, setOpen] = useState(() => new Set(defaultExpanded));
  const [inner, setInner] = useState(defaultValue);
  const selected = value === undefined ? inner : value;
  const [cursor, setCursor] = useState(selected ?? nodes[0]?.id);
  const host = useRef<HTMLDivElement>(null);

  const rows: Flat[] = [];
  const walk = (list: TreeNode[], depth: number, parent?: string) =>
    list.forEach((node, at) => {
      rows.push({ node, depth, parent, size: list.length, at: at + 1 });
      if (node.children && open.has(node.id)) walk(node.children, depth + 1, node.id);
    });
  walk(nodes, 0);
  const active = rows.some((row) => row.node.id === cursor) ? cursor : rows[0]?.node.id;

  const setExpanded = (id: string, expand: boolean) =>
    setOpen((was) => {
      const next = new Set(was);
      if (expand) next.add(id);
      else next.delete(id);
      return next;
    });
  const focus = (id?: string) => {
    if (!id) return;
    setCursor(id);
    host.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus();
  };
  const choose = (node: TreeNode) => {
    if (node.children) setExpanded(node.id, !open.has(node.id));
    setInner(node.id);
    onValueChange?.(node.id, node);
  };
  const onKeyDown = (event: KeyboardEvent, row: Flat) => {
    const at = rows.indexOf(row);
    const { node } = row;
    const isOpen = open.has(node.id);
    if (event.key === "ArrowDown") focus(rows[at + 1]?.node.id);
    else if (event.key === "ArrowUp") focus(rows[at - 1]?.node.id);
    else if (event.key === "Home") focus(rows[0]?.node.id);
    else if (event.key === "End") focus(rows.at(-1)?.node.id);
    else if (event.key === "ArrowRight" && node.children) {
      if (isOpen) focus(rows[at + 1]?.node.id);
      else setExpanded(node.id, true);
    } else if (event.key === "ArrowLeft") {
      if (node.children && isOpen) setExpanded(node.id, false);
      else focus(row.parent);
    }
    else if (event.key === "Enter" || event.key === " ") choose(node);
    else if (event.key.length === 1 && /\S/.test(event.key) && !event.metaKey && !event.ctrlKey) {
      focus([...rows.slice(at + 1), ...rows.slice(0, at)].find((other) => other.node.label.toLowerCase().startsWith(event.key.toLowerCase()))?.node.id);
    } else return;
    event.preventDefault();
  };
  return (
    <div ref={host} role="tree" aria-label={ariaLabel} data-slot="tree-view" className={cn("flex w-full flex-col text-[13px]", className)}>
      {rows.map((row) => {
        const { node, depth } = row;
        const isOpen = open.has(node.id);
        return (
          <div
            key={node.id}
            role="treeitem"
            data-id={node.id}
            tabIndex={node.id === active ? 0 : -1}
            aria-level={depth + 1}
            aria-setsize={row.size}
            aria-posinset={row.at}
            aria-expanded={node.children ? isOpen : undefined}
            aria-selected={node.id === selected}
            onClick={() => {
              setCursor(node.id);
              choose(node);
            }}
            onKeyDown={(event) => onKeyDown(event, row)}
            className="relative flex h-7 cursor-default items-center gap-1.5 rounded-md pe-2 transition-[background-color,opacity,translate] duration-150 ease-out outline-none select-none hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-selected:bg-foreground/7 aria-selected:text-foreground starting:-translate-y-1 starting:opacity-0"
            style={{ paddingInlineStart: depth * 16 + 4 }}
          >
            {Array.from({ length: depth }, (_, i) => (
              <span key={i} aria-hidden className="absolute inset-y-0 w-px bg-border" style={{ insetInlineStart: i * 16 + 11 }} />
            ))}
            <ChevronRightIcon aria-hidden className={cn("size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out", isOpen ? "rotate-90" : "rtl:-scale-x-100", !node.children && "invisible")} />
            <span aria-hidden className="flex shrink-0 opacity-70 [&_svg]:size-4">{node.icon ?? (node.children ? isOpen ? <FolderOpenIcon /> : <FolderIcon /> : <FileIcon />)}</span>
            <span className="min-w-0 flex-1 truncate">{node.label}</span>
            {node.trailing}
          </div>
        );
      })}
    </div>
  );
}
