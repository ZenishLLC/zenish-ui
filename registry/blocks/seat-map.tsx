"use client";

import { AccessibilityIcon, XIcon } from "lucide-react";
import { type ComponentProps, type KeyboardEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";

const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: cents % 100 ? 2 : 0 });

/** Rows that share a price. Rows run from the stage to the back. */
export type SeatZone = { name: string; cents: number; rows: string[]; seats: number };

export type SeatMapProps = Omit<ComponentProps<"section">, "onSelect" | "defaultValue"> & {
  heading?: string;
  detail?: string;
  zones?: SeatZone[];
  /** Seats that are gone, such as "A3". */
  taken?: string[];
  /** Seats with room for a wheelchair. */
  accessible?: string[];
  /** Fee per ticket in cents. */
  fee?: number;
  /** May return a promise. Seats are only confirmed once it resolves. */
  onSelect?: (seats: string[]) => void | Promise<void>;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (next: string[]) => void;
};

const hall: SeatZone[] = [
  { name: "Front", cents: 6500, rows: ["A", "B"], seats: 8 },
  { name: "Middle", cents: 4200, rows: ["C", "D", "E"], seats: 10 },
  { name: "Back", cents: 2800, rows: ["F", "G", "H"], seats: 12 },
];

export function SeatMap({
  heading = "An evening of string quartets",
  detail = "Friday, May 21 at 7:30 PM, Alder Hall",
  zones = hall,
  taken = ["A3", "A4", "A5", "B2", "B6", "C4", "C5", "C9", "D1", "D2", "D7", "E3", "E4", "E10", "F2", "F8", "F9", "G5", "G6", "H11"],
  accessible = ["H1", "H2", "H12"],
  fee = 400,
  onSelect,
  value,
  defaultValue = ["B4", "B5"],
  onValueChange,
  className,
  ...props
}: SeatMapProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [state, setState] = useState<"open" | "sending" | "held" | "failed">("open");
  const map = useRef<HTMLDivElement>(null);

  const rows = zones.flatMap((zone) => zone.rows.map((row) => ({ row, zone })));
  const zoneOf = (id: string) => rows.find((entry) => id.startsWith(entry.row))?.zone;
  const selected = current.filter((id) => !taken.includes(id));
  const total = selected.reduce((sum, id) => sum + (zoneOf(id)?.cents ?? 0) + fee, 0);
  const focusable = selected[0] ?? rows.flatMap(({ row, zone }) => Array.from({ length: zone.seats }, (_, i) => `${row}${i + 1}`)).find((id) => !taken.includes(id));

  function toggle(id: string) {
    if (taken.includes(id)) return;
    change(selected.includes(id) ? selected.filter((entry) => entry !== id) : [...selected, id]);
    setState("open");
  }

  function move(event: KeyboardEvent, rowAt: number, seat: number) {
    const down = Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp");
    const across = Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft");
    if (!down && !across) return;
    event.preventDefault();
    const next = rows[rowAt + down];
    // Rows grow toward the back, so moving between them keeps the distance from the aisle.
    const shift = next ? (next.zone.seats - rows[rowAt]!.zone.seats) / 2 : 0;
    const to = next ? Math.min(next.zone.seats, Math.max(1, seat + across + (down ? shift : 0))) : seat;
    map.current?.querySelector<HTMLElement>(`[data-seat="${next?.row}${to}"]`)?.focus();
  }

  async function confirm() {
    setState("sending");
    try {
      await onSelect?.(selected);
      setState("held");
    } catch {
      setState("failed");
    }
  }

  return (
    <section data-slot="seat-map" className={cn("mx-auto grid w-full max-w-6xl items-start gap-x-16 gap-y-10 px-4 py-6 text-sm [overflow-wrap:anywhere] sm:px-6 sm:py-10 lg:grid-cols-[minmax(0,1fr)_20rem]", className)} {...props}>
      <div className="min-w-0">
        <h1 className="text-2xl font-medium tracking-tight">{heading}</h1>
        <p className="mt-1 text-muted-foreground">{detail}</p>
        <div className="mt-10">
          <svg aria-hidden viewBox="0 0 400 34" className="mx-auto w-3/5" fill="none">
            <path d="M4 30Q200-14 396 30" stroke="var(--foreground)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          </svg>
          <p className="-mt-1 text-center text-[13px] text-muted-foreground">Stage</p>
          <div ref={map} role="group" aria-label="Seats. Move with the arrow keys." className="mt-8 grid gap-6">
            {zones.map((zone) => (
              <div key={zone.name} role="group" aria-label={`${zone.name}, ${usd(zone.cents)}`}>
                <p className="mb-2.5 text-center text-[13px]">
                  {zone.name} <span className="ms-1 text-muted-foreground tabular-nums">{usd(zone.cents)}</span>
                </p>
                <div className="grid gap-1 sm:gap-1.5">
                  {zone.rows.map((row) => (
                    <div key={row} className="flex items-center justify-center gap-0.5 sm:gap-1.5">
                      <span aria-hidden className="w-4 text-[11px] text-muted-foreground sm:w-6 sm:text-xs">{row}</span>
                      {Array.from({ length: zone.seats }, (_, i) => {
                        const id = `${row}${i + 1}`;
                        const gone = taken.includes(id);
                        const on = selected.includes(id);
                        const chair = accessible.includes(id);
                        return (
                          <button
                            key={id}
                            type="button"
                            data-seat={id}
                            tabIndex={id === focusable ? 0 : -1}
                            aria-pressed={gone ? undefined : on}
                            aria-disabled={gone || undefined}
                            aria-label={`Row ${row}, seat ${i + 1}, ${zone.name}, ${usd(zone.cents)}${chair ? ", wheelchair space" : ""}${gone ? ", taken" : ""}`}
                            onKeyDown={(event) => move(event, rows.findIndex((entry) => entry.row === row), i + 1)}
                            onClick={() => toggle(id)}
                            className={cn(
                              "grid h-7 min-w-0 flex-[0_1_2.25rem] cursor-default place-items-center rounded-t-lg rounded-b-sm text-[11px] tabular-nums transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:h-9 sm:rounded-t-xl sm:text-xs [&_svg]:size-3.5",
                              i === zone.seats / 2 && "ms-2 sm:ms-5",
                              gone ? "bg-foreground/5 text-transparent" : on ? "bg-primary text-primary-foreground" : "bg-card text-foreground/70 shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_26%,transparent)] hover:text-foreground hover:shadow-[inset_0_0_0_1px_var(--foreground)]",
                            )}
                          >
                            {chair && !gone ? <AccessibilityIcon aria-hidden /> : i + 1}
                          </button>
                        );
                      })}
                      <span aria-hidden className="w-4 sm:w-6" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <ul aria-label="Key" className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px] text-muted-foreground">
            <li className="flex items-center gap-2"><span aria-hidden className="size-3.5 rounded-t-[5px] rounded-b-xs bg-card shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_26%,transparent)]" /> Free</li>
            <li className="flex items-center gap-2"><span aria-hidden className="size-3.5 rounded-t-[5px] rounded-b-xs bg-primary" /> Yours</li>
            <li className="flex items-center gap-2"><span aria-hidden className="size-3.5 rounded-t-[5px] rounded-b-xs bg-foreground/8" /> Taken</li>
            {accessible.length ? <li className="flex items-center gap-1.5"><AccessibilityIcon aria-hidden className="size-3.5" /> Wheelchair space</li> : null}
          </ul>
        </div>
      </div>

      <aside aria-label="Your seats" className="lg:sticky lg:top-10">
        <h2 className="border-b border-foreground pb-3 text-base font-medium">Your seats</h2>
        {selected.length ? (
          <ul>
            {selected.map((id) => (
              <li key={id} className="flex items-center gap-3 border-b border-border py-2">
                <span>Row {id.replace(/\d+/, "")}, seat {id.replace(/\D+/, "")}</span>
                <span className="ms-auto tabular-nums">{usd(zoneOf(id)?.cents ?? 0)}</span>
                <Button variant="ghost" size="icon-sm" className="-me-1.5 text-muted-foreground" aria-label={`Remove seat ${id}`} onClick={() => toggle(id)}>
                  <XIcon />
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border-b border-border py-4 text-muted-foreground">Pick a seat on the map.</p>
        )}
        <dl className="py-4">
          <div className="flex justify-between text-muted-foreground">
            <dt>Booking fee, {usd(fee)} each</dt>
            <dd className="tabular-nums">{usd(fee * selected.length)}</dd>
          </div>
          <div className="mt-3 flex items-baseline justify-between text-base font-medium">
            <dt>Total</dt>
            <dd><output className="text-xl tracking-tight tabular-nums">{usd(total)}</output></dd>
          </div>
        </dl>
        <Button size="lg" className="w-full" disabled={!selected.length} loading={state === "sending"} onClick={confirm}>
          {selected.length ? `Confirm ${selected.length} ${selected.length === 1 ? "seat" : "seats"}` : "Confirm seats"}
        </Button>
        <p role="status" className={cn("mt-3 min-h-5 text-[13px]", state === "failed" ? "text-destructive" : "text-muted-foreground")}>
          {state === "held" ? "These seats are yours for the next 10 minutes." : state === "failed" ? "Someone may have been faster. Pick again." : ""}
        </p>
      </aside>
    </section>
  );
}
