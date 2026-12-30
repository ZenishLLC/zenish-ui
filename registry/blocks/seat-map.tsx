"use client";
import { Button } from "@/components/ui/button";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { type ComponentProps, useState } from "react";
const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
export type SeatMapProps = Omit<
  ComponentProps<"section">,
  "heading" | "rows" | "taken" | "price" | "onSelect" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  rows?: string[];
  taken?: string[];
  price?: number;
  onSelect?: (seats: string[]) => void;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (next: string[]) => void;
};
export function SeatMap({
  heading = "Choose your seats",
  rows = ["A", "B", "C", "D", "E"],
  taken = ["A2", "A3", "B5", "C1", "C6", "D2"],
  price = 1800,
  onSelect,
  value,
  defaultValue = [],
  onValueChange,
  className,
  ...rest
}: SeatMapProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const selected = current.filter((s) => !taken.includes(s));
  const [confirmed, setConfirmed] = useState("");
  return (
    <section
      data-slot="seat-map"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-lg",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <div className="my-8 rounded-3xl bg-tray p-4 sm:p-8">
        <p className="mb-8 rounded-t-xl border-t-4 py-3 text-center text-muted-foreground">Stage</p>
        {rows.map((row) => (
          <div key={row} className="mb-3 flex justify-center gap-2">
            {Array.from({ length: 6 }, (_, i) => {
              const id = row + (i + 1);
              return (
                <Button
                  key={id}
                  size="icon"
                  className={cn(i === 3 && "ms-3", taken.includes(id) && "line-through")}
                  variant={selected.includes(id) ? "brand" : "outline"}
                  disabled={taken.includes(id)}
                  aria-pressed={selected.includes(id)}
                  onClick={() =>
                    change(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])
                  }
                >
                  {id}
                </Button>
              );
            })}
          </div>
        ))}
        <p className="mt-6 text-center text-xs text-muted-foreground">Crossed out seats are taken.</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <output>
          {selected.length} selected · {usd(selected.length * price)}
        </output>
        <Button
          disabled={!selected.length}
          onClick={() => {
            onSelect?.(selected);
            setConfirmed(selected.join(", "));
          }}
        >
          Confirm seats
        </Button>
      </div>
      {confirmed === selected.join(", ") && confirmed && (
        <p className="mt-4" role="status">
          Confirmed seats · {confirmed}
        </p>
      )}
    </section>
  );
}
