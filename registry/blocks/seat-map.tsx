"use client";

import { AccessibilityIcon, CheckCircle2Icon, TicketIcon, XIcon } from "lucide-react";
import { type ComponentProps, type KeyboardEvent, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export type SeatMapProps = Omit<
  ComponentProps<"section">,
  "heading" | "rows" | "taken" | "price" | "onSelect" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  eventDetail?: string;
  rows?: string[];
  taken?: string[];
  price?: number;
  onSelect?: (seats: string[]) => void;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (next: string[]) => void;
};

type ZoneInfo = { name: string; cents: number; badge: "brand" | "success" | "neutral" };

const defaultRows = ["A", "B", "C", "D", "E", "F"];
const SEATS_PER_ROW = 8;
const defaultTaken = ["A3", "A4", "A5", "B2", "B6", "C4", "C5", "D1", "D7", "E3", "F2", "F8"];
const accessibleSeats = new Set(["E1", "E2", "E7", "E8"]);

function zoneForRow(row: string, overridePrice?: number): ZoneInfo {
  if (overridePrice !== undefined) return { name: "Standard", cents: overridePrice, badge: "neutral" };
  if (row === "A" || row === "B") return { name: "Front Orchestra", cents: 6500, badge: "brand" };
  if (row === "C" || row === "D") return { name: "Main Floor", cents: 4200, badge: "success" };
  return { name: "Balcony", cents: 2800, badge: "neutral" };
}

export function SeatMap({
  heading = "Alder Hall · Chamber Series",
  eventDetail = "Friday, May 21 · 19:30 · Doors open 18:45",
  rows = defaultRows,
  taken = defaultTaken,
  price,
  onSelect,
  value,
  defaultValue = ["B4", "B5"],
  onValueChange,
  className,
  ...rest
}: SeatMapProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const selected = current.filter((s) => !taken.includes(s));
  const [confirmed, setConfirmed] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const gridRef = useRef<HTMLDivElement>(null);

  const feePerTicket = 400;
  const ticketSubtotal = selected.reduce((sum, id) => sum + zoneForRow(id[0] ?? "A", price).cents, 0);
  const fees = selected.length * feePerTicket;
  const total = ticketSubtotal + fees;

  function toggleSeat(id: string) {
    if (taken.includes(id)) return;
    const isOn = selected.includes(id);
    const next = isOn ? selected.filter((s) => s !== id) : [...selected, id];
    change(next);
    setConfirmed([]);
    setNotice(isOn ? `Removed seat ${id}.` : `Selected seat ${id}.`);
  }

  function onSeatKeyDown(event: KeyboardEvent<HTMLButtonElement>, rowIdx: number, colIdx: number) {
    let nr = rowIdx;
    let nc = colIdx;
    if (event.key === "ArrowRight") nc = Math.min(SEATS_PER_ROW - 1, colIdx + 1);
    else if (event.key === "ArrowLeft") nc = Math.max(0, colIdx - 1);
    else if (event.key === "ArrowDown") nr = Math.min(rows.length - 1, rowIdx + 1);
    else if (event.key === "ArrowUp") nr = Math.max(0, rowIdx - 1);
    else return;
    event.preventDefault();
    const targetId = `${rows[nr]}${nc + 1}`;
    const el = gridRef.current?.querySelector<HTMLButtonElement>(`[data-seat="${targetId}"]`);
    el?.focus();
  }

  return (
    <section
      data-slot="seat-map"
      className={cn("mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-8", className)}
      {...rest}
    >
      <p role="status" className="sr-only">{notice}</p>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
          <p className="mt-1 text-muted-foreground">{eventDetail}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge tone="brand">Front Orchestra · $65</Badge>
          <Badge tone="success">Main Floor · $42</Badge>
          <Badge tone="neutral">Balcony · $28</Badge>
        </div>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        {/* Interactive seat map */}
        <Card variant="tray" className="p-2.5 sm:p-6">
          <div className="rounded-2xl border border-border bg-card p-3 sm:p-6">
            {/* Drawn curved stage */}
            <div className="mx-auto mb-6 max-w-md text-center">
              <svg aria-hidden viewBox="0 0 360 36" className="w-full text-foreground" fill="none">
                <path d="M16 30 Q180 2 344 30" stroke="currentColor" strokeOpacity="0.32" strokeWidth="3" strokeLinecap="round" />
                <path d="M36 33 Q180 11 324 33" stroke="var(--brand)" strokeOpacity="0.4" strokeWidth="1.2" />
              </svg>
              <span className="text-xs font-medium text-muted-foreground">Stage</span>
            </div>

            {/* Seat rows */}
            <div ref={gridRef} role="group" aria-label="Venue seating chart" className="flex flex-col gap-1.5 sm:gap-2">
              {rows.map((row, rIdx) => {
                const zone = zoneForRow(row, price);
                return (
                  <div key={row} className="flex items-center justify-center gap-1 sm:gap-1.5">
                    <span className="w-4 shrink-0 text-center font-mono text-[11px] font-medium text-muted-foreground sm:w-5 sm:text-xs">
                      {row}
                    </span>
                    {Array.from({ length: SEATS_PER_ROW }, (_, cIdx) => {
                      const id = `${row}${cIdx + 1}`;
                      const isTaken = taken.includes(id);
                      const isSelected = selected.includes(id);
                      const isAccessible = accessibleSeats.has(id);
                      return (
                        <button
                          key={id}
                          type="button"
                          data-seat={id}
                          aria-pressed={isSelected}
                          aria-disabled={isTaken || undefined}
                          aria-label={`Seat ${id}, ${zone.name}, ${usd(zone.cents)}${isAccessible ? ", wheelchair accessible" : ""}${isTaken ? ", unavailable" : ""}`}
                          onKeyDown={(event) => onSeatKeyDown(event, rIdx, cIdx)}
                          onClick={() => toggleSeat(id)}
                          className={cn(
                            "grid size-7 shrink-0 place-items-center rounded-md border text-[10px] font-medium tabular-nums transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring sm:size-9 sm:rounded-lg sm:text-xs",
                            cIdx === 4 && "ms-1.5 sm:ms-4",
                            isTaken
                              ? "cursor-not-allowed border-border/60 bg-tray text-muted-foreground/50 line-through"
                              : isSelected
                                ? "border-brand bg-brand text-brand-foreground shadow-xs"
                                : zone.badge === "brand"
                                  ? "border-brand/35 bg-brand/6 text-foreground hover:bg-brand/14"
                                  : zone.badge === "success"
                                    ? "border-success/35 bg-success/8 text-foreground hover:bg-success/16"
                                    : "border-border bg-card text-foreground hover:bg-accent",
                          )}
                        >
                          {isAccessible && !isTaken && !isSelected ? (
                            <AccessibilityIcon className="size-3.5" aria-hidden />
                          ) : (
                            id
                          )}
                        </button>
                      );
                    })}
                    <span className="hidden w-5 shrink-0 text-center font-mono text-xs text-muted-foreground sm:inline">
                      {row}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-3.5 rounded-sm border border-brand/35 bg-brand/8" aria-hidden /> Available
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-3.5 rounded-sm bg-brand" aria-hidden /> Selected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-3.5 rounded-sm border border-border bg-tray" aria-hidden /> Unavailable
              </span>
              <span className="inline-flex items-center gap-1.5">
                <AccessibilityIcon className="size-3.5" aria-hidden /> Accessible (Row E)
              </span>
            </div>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">
              Use arrow keys to move between seats and Enter or Space to select.
            </p>
          </div>
        </Card>

        {/* Selection summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TicketIcon className="size-4 text-muted-foreground" aria-hidden />
              Selected seats
            </CardTitle>
            <CardDescription>{selected.length} {selected.length === 1 ? "seat" : "seats"} held</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {selected.length ? (
              <ul className="divide-y divide-border rounded-xl border border-border">
                {selected.map((id) => {
                  const zone = zoneForRow(id[0] ?? "A", price);
                  return (
                    <li key={id} className="flex items-center justify-between gap-2 px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <Badge tone="brand" size="sm" className="font-mono">{id}</Badge>
                        <span className="text-xs text-muted-foreground">{zone.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium tabular-nums">{usd(zone.cents)}</span>
                        <Button variant="ghost" size="icon-xs" aria-label={`Remove seat ${id}`} onClick={() => toggleSeat(id)}>
                          <XIcon />
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="rounded-xl bg-tray px-4 py-6 text-center text-xs text-muted-foreground">
                Select one or more seats on the map to build your order.
              </p>
            )}

            <dl className="flex flex-col gap-1.5 border-t border-border pt-3 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <dt>Tickets ({selected.length})</dt>
                <dd className="tabular-nums">{usd(ticketSubtotal)}</dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>Facility fee ($4 / ticket)</dt>
                <dd className="tabular-nums">{usd(fees)}</dd>
              </div>
              <div className="mt-1 flex justify-between border-t border-border pt-2.5 text-sm font-medium">
                <dt>Total</dt>
                <dd><output className="tabular-nums">{usd(total)}</output></dd>
              </div>
            </dl>

            <Button
              size="lg"
              className="w-full"
              disabled={!selected.length}
              onClick={() => {
                onSelect?.(selected);
                setConfirmed(selected);
                setNotice(`Confirmed seats ${selected.join(", ")}.`);
              }}
            >
              Confirm {selected.length || ""} {selected.length === 1 ? "seat" : "seats"}
            </Button>

            {confirmed.length > 0 ? (
              <Alert tone="success" icon={<CheckCircle2Icon />} title={`Held seats: ${confirmed.join(", ")}`}>
                Tickets are reserved for 10 minutes while you complete payment.
              </Alert>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
