import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type TicketProps = Omit<ComponentProps<"article">, "title"> & {
  title: ReactNode;
  subtitle?: ReactNode;
  facts: { label: string; value: ReactNode }[];
  /** Below the tear line: a code, a barcode or a button. */
  stub?: ReactNode;
  accent?: string;
};

/** Notches are cut from the shape itself, so it sits on any background. */
export function Ticket({ className, title, subtitle, facts, stub, accent = "var(--brand)", ...props }: TicketProps) {
  const cut = "[mask-composite:intersect] [mask-repeat:no-repeat]";
  return (
    <article data-slot="ticket" className={cn("w-full max-w-72 drop-shadow-md", className)} {...props}>
      <div className={cn("overflow-hidden rounded-t-3xl bg-card", cut)} style={{ maskImage: "radial-gradient(circle 9px at 0 100%, transparent 98%, black), radial-gradient(circle 9px at 100% 100%, transparent 98%, black)" }}>
        <div className="h-1.5" style={{ background: accent }} />
        <div className="p-5">
          <h3 className="text-xl font-medium tracking-tight text-balance">{title}</h3>
          {subtitle ? <p className="mt-0.5 text-[13px] text-muted-foreground">{subtitle}</p> : null}
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3.5">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-xs text-muted-foreground">{fact.label}</dt>
                <dd className="font-medium tabular-nums">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      {stub ? (
        <div className={cn("relative rounded-b-3xl bg-card p-5", cut)} style={{ maskImage: "radial-gradient(circle 9px at 0 0, transparent 98%, black), radial-gradient(circle 9px at 100% 0, transparent 98%, black)" }}>
          <span aria-hidden className="absolute inset-x-4 top-0 border-t-2 border-dashed border-foreground/15" />
          {stub}
        </div>
      ) : null}
    </article>
  );
}

/** Bars drawn from the text. Decorative: use QrCode for something a scanner can read. */
export function TicketBars({ value, className }: { value: string; className?: string }) {
  let seed = [...value].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 11);
  let x = 0;
  const bars = Array.from({ length: 46 }, () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const width = 1 + (seed % 3);
    const at = x;
    x += width + 1 + ((seed >> 5) % 2);
    return { at, width };
  });
  return (
    <div className={cn("text-center", className)}>
      <svg viewBox={`0 0 ${x} 30`} preserveAspectRatio="none" className="h-11 w-full fill-foreground" aria-hidden>
        {bars.map((bar) => (
          <rect key={bar.at} x={bar.at} width={bar.width} height="30" />
        ))}
      </svg>
      <p className="mt-1.5 font-mono text-xs tracking-widest text-muted-foreground">{value}</p>
    </div>
  );
}
