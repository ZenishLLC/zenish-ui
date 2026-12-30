"use client";

import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon, SearchIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, InputGroup } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type Column<Row> = {
  id: string;
  header: string;
  cell: (row: Row) => ReactNode;
  /** Returns the value to sort by. Leave out to turn sorting off. */
  sort?: (row: Row) => string | number;
  numeric?: boolean;
  className?: string;
};

export type DataTableProps<Row> = {
  rows: Row[];
  columns: Column<Row>[];
  getId: (row: Row) => string;
  /** Names a row for its checkbox. */
  getLabel?: (row: Row) => string;
  /** Text to search. Shows a search field when set. */
  searchText?: (row: Row) => string;
  searchPlaceholder?: string;
  /** Adds checkboxes. Receives the chosen ids. */
  onSelectionChange?: (ids: string[]) => void;
  /** Shown in place of the search field while rows are selected. */
  bulkActions?: (ids: string[], clear: () => void) => ReactNode;
  /** Filters or buttons at the end of the toolbar. */
  toolbar?: ReactNode;
  pageSize?: number;
  defaultSort?: { id: string; desc?: boolean };
  loading?: boolean;
  empty?: ReactNode;
  className?: string;
};

export function DataTable<Row>({ rows, columns, getId, getLabel = getId, searchText, searchPlaceholder = "Search", onSelectionChange, bulkActions, toolbar, pageSize = 10, defaultSort, loading, empty, className }: DataTableProps<Row>) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState(defaultSort);
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState<string[]>([]);
  const select = (ids: string[]) => {
    setPicked(ids);
    onSelectionChange?.(ids);
  };
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const found = searchText && words.length ? rows.filter((row) => words.every((word) => searchText(row).toLowerCase().includes(word))) : rows;
  const by = columns.find((column) => column.id === sort?.id)?.sort;
  const ordered = by
    ? [...found].sort((a, b) => {
        const [x, y] = [by(a), by(b)];
        const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
        return sort?.desc ? -order : order;
      })
    : found;
  const pages = Math.max(1, Math.ceil(ordered.length / pageSize));
  const at = Math.min(page, pages);
  const shown = ordered.slice((at - 1) * pageSize, at * pageSize);
  const shownIds = shown.map(getId);
  const chosen = shownIds.filter((id) => picked.includes(id)).length;
  const selectable = !!(onSelectionChange || bulkActions);
  const cycle = (id: string) => {
    setSort(sort?.id !== id ? { id } : sort.desc ? undefined : { id, desc: true });
    setPage(1);
  };
  return (
    <div data-slot="data-table" className={cn("flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs [--pad:1.25rem]", className)}>
      {searchText || toolbar || (picked.length > 0 && bulkActions) ? (
        <div className="flex min-h-13 flex-wrap items-center gap-2 border-b border-border px-(--pad) py-2.5">
          {picked.length > 0 && bulkActions ? (
            <>
              <span className="text-[13px] font-medium tabular-nums">{picked.length} selected</span>
              {bulkActions(picked, () => select([]))}
            </>
          ) : searchText ? (
            <InputGroup leading={<SearchIcon />} className="max-w-64 min-w-40 flex-1">
              <Input
                type="search"
                aria-label={searchPlaceholder}
                placeholder={searchPlaceholder}
                value={query}
                onValueChange={(next) => {
                  setQuery(next);
                  setPage(1);
                }}
              />
            </InputGroup>
          ) : null}
          {toolbar ? <div className="ms-auto flex items-center gap-2">{toolbar}</div> : null}
        </div>
      ) : null}
      <Table aria-busy={loading || undefined}>
        <TableHeader>
          <TableRow>
            {selectable ? (
              <TableHead className="w-10 pe-0">
                <Checkbox
                  aria-label="Select all on this page"
                  checked={chosen > 0 && chosen === shown.length}
                  indeterminate={chosen > 0 && chosen < shown.length}
                  onCheckedChange={(on) => select(on ? [...new Set([...picked, ...shownIds])] : picked.filter((id) => !shownIds.includes(id)))}
                />
              </TableHead>
            ) : null}
            {columns.map((column) => {
              const active = sort?.id === column.id;
              const Icon = active ? (sort.desc ? ArrowDownIcon : ArrowUpIcon) : ChevronsUpDownIcon;
              return (
                <TableHead key={column.id} numeric={column.numeric} className={column.className} aria-sort={active ? (sort.desc ? "descending" : "ascending") : undefined}>
                  {column.sort ? (
                    <button type="button" onClick={() => cycle(column.id)} className={cn("group/sort -mx-1.5 inline-flex h-6 cursor-default items-center gap-1 rounded-md px-1.5 outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring", column.numeric && "flex-row-reverse", active && "text-foreground")}>
                      {column.header}
                      <Icon className={cn("size-3", !active && "opacity-0 group-hover/sort:opacity-60 group-focus-visible/sort:opacity-60")} />
                    </button>
                  ) : (
                    column.header
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading
            ? Array.from({ length: Math.min(pageSize, 6) }, (_, i) => (
                <TableRow key={i}>
                  {selectable ? <TableCell className="w-10" /> : null}
                  {columns.map((column, c) => (
                    <TableCell key={column.id} numeric={column.numeric}>
                      <Skeleton className={cn("h-3", column.numeric ? "ms-auto w-12" : ["w-32", "w-20", "w-24"][(i + c) % 3])} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : shown.map((row) => {
                const id = getId(row);
                const on = picked.includes(id);
                return (
                  <TableRow key={id} selected={selectable ? on : undefined}>
                    {selectable ? (
                      <TableCell className="w-10 pe-0">
                        <Checkbox aria-label={`Select ${getLabel(row)}`} checked={on} onCheckedChange={(next) => select(next ? [...picked, id] : picked.filter((other) => other !== id))} />
                      </TableCell>
                    ) : null}
                    {columns.map((column) => (
                      <TableCell key={column.id} numeric={column.numeric} className={column.className}>
                        {column.cell(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
        </TableBody>
      </Table>
      {!loading && shown.length === 0 ? (empty ?? <EmptyState icon={<SearchIcon />} title={query ? `Nothing matches “${query}”` : "Nothing here yet"} description={query ? "Try fewer or different words." : undefined} />) : null}
      {!loading && ordered.length > pageSize ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-(--pad) py-2.5">
          <span className="text-xs text-muted-foreground tabular-nums" role="status">
            {(at - 1) * pageSize + 1} to {Math.min(at * pageSize, ordered.length)} of {ordered.length.toLocaleString("en-US")}
          </span>
          <Pagination count={pages} page={at} onPageChange={setPage} />
        </div>
      ) : null}
    </div>
  );
}
