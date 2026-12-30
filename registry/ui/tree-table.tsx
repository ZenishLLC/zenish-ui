"use client";

import { ChevronRightIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type TreeRow<Row> = Row & { id: string; children?: TreeRow<Row>[] };
export type TreeTableProps<Row> = {
  rows: TreeRow<Row>[];
  /** The first column holds the tree. */
  columns: { id: string; header: string; cell: (row: TreeRow<Row>) => ReactNode; numeric?: boolean }[];
  /** Names a row for its toggle. */
  getLabel: (row: TreeRow<Row>) => string;
  defaultExpanded?: string[];
  className?: string;
};

/** Rows that open to show what they are made of, with the numbers still lined up. */
export function TreeTable<Row>({ rows, columns, getLabel, defaultExpanded = [], className }: TreeTableProps<Row>) {
  const [open, setOpen] = useState(() => new Set(defaultExpanded));
  const shown: { row: TreeRow<Row>; level: number }[] = [];
  const walk = (list: TreeRow<Row>[], level: number) =>
    list.forEach((row) => {
      shown.push({ row, level });
      if (row.children && open.has(row.id)) walk(row.children, level + 1);
    });
  walk(rows, 0);
  const toggle = (id: string) =>
    setOpen((was) => {
      const next = new Set(was);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  return (
    <div data-slot="tree-table" className={cn("w-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm", className)}>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.id} numeric={column.numeric}>{column.header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.map(({ row, level }) => {
            const expanded = open.has(row.id);
            return (
              <TableRow key={row.id} className={cn(level > 0 && "transition-opacity duration-250 starting:opacity-0")}>
                {columns.map((column, i) => (
                  <TableCell key={column.id} numeric={column.numeric} className={cn(level === 0 && row.children && "font-medium")}>
                    {i ? (
                      column.cell(row)
                    ) : (
                      <span className="flex items-center gap-1.5" style={{ paddingInlineStart: level * 20 }}>
                        {row.children ? (
                          <button type="button" aria-expanded={expanded} aria-label={`${expanded ? "Close" : "Open"} ${getLabel(row)}`} onClick={() => toggle(row.id)} className="-ms-1 grid size-6 shrink-0 cursor-default place-items-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
                            <ChevronRightIcon className={cn("size-3.5 transition-transform duration-200 ease-out", expanded ? "rotate-90" : "rtl:-scale-x-100")} />
                          </button>
                        ) : (
                          <span className="w-5 shrink-0" />
                        )}
                        {column.cell(row)}
                      </span>
                    )}
                  </TableCell>
                ))}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
