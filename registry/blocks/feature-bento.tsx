"use client";

import type { ComponentProps, ReactNode } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { DotMap } from "@/components/charts/dot-map";
import { Avatar } from "@/components/ui/avatar";
import { Reactions } from "@/components/ui/reactions";
import { cn } from "@/lib/utils";

export type BentoTile = { title: string; text: string; scene: ReactNode; /** Columns out of six on wide screens. */ span?: 2 | 3 | 4 };
export type FeatureBentoProps = Omit<ComponentProps<"section">, "title"> & { title?: string; tiles?: BentoTile[] };

const entries = [
  { time: "9:12", what: "Asked to move Thursday’s visit", from: "Mail" },
  { time: "9:20", what: "Moved to Monday, 10:40", from: "Calendar" },
  { time: "9:21", what: "Paid $48 for the last visit", from: "Payments" },
  { time: "11:05", what: "Home exercises updated by Mara", from: "Chart" },
];

function PatientRecord() {
  return (
    <div className="flex h-full items-end">
      <div className="w-full rounded-2xl border border-border bg-card shadow-sm">
        <p className="flex items-baseline justify-between gap-4 px-5 py-3.5">
          <span className="font-medium">Ellis Lane</span>
          <span className="text-[13px] text-muted-foreground">Today</span>
        </p>
        <ol>
          {entries.map((entry) => (
            <li key={entry.time} className="grid grid-cols-[3rem_minmax(0,1fr)_auto] gap-3 border-t border-border px-5 py-2.5 text-[13px]">
              <span className="text-muted-foreground tabular-nums">{entry.time}</span>
              <span className="truncate">{entry.what}</span>
              <span className="text-muted-foreground">{entry.from}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

const hours = ["8", "9", "10", "11", "12", "1", "2", "3", "4", "5"].map((hour, i) => ({ hour, visits: [12, 26, 41, 38, 22, 30, 57, 49, 33, 18][i]! }));
const defaultTiles: BentoTile[] = [
  { span: 4, title: "One record for each patient", text: "Mail, bookings and payments land in the same place, minutes after they happen.", scene: <PatientRecord /> },
  {
    span: 2,
    title: "Notes your team can answer",
    text: "Ask a question on a chart, not in a hallway.",
    scene: (
      <div className="flex h-full flex-col justify-end gap-3 px-1">
        <div className="rounded-2xl border border-border bg-card p-3.5 shadow-sm">
          <p className="mb-1 flex items-center gap-2 text-[13px] font-medium">
            <Avatar name="Mara Lindholm" size="xs" /> Mara Lindholm
          </p>
          <p className="text-[13px]/5">Knee is much better. Move the next visit out two weeks?</p>
        </div>
        <Reactions defaultValue={[{ emoji: "👍", label: "Thumbs up", count: 2, mine: true }, { emoji: "🎉", label: "Celebrate", count: 1 }]} />
      </div>
    ),
  },
  {
    span: 2,
    title: "See the busy hour coming",
    text: "Staff for two o'clock, not for the average.",
    scene: (
      <div className="flex h-full flex-col justify-end">
        <BarChart label="Visits by hour" data={hours} index="hour" series={[{ key: "visits", label: "Visits" }]} highlightMax showLegend={false} showGrid={false} height={186} />
      </div>
    ),
  },
  {
    span: 4,
    title: "Clinics in six cities, one waiting list",
    text: "Patients see the nearest opening. You see all of them.",
    scene: (
      <div className="relative h-full">
        <DotMap
          label="Clinic locations"
          height={236}
          markers={[
            { id: "yvr", label: "Vancouver", lat: 49.3, lon: -123.1, value: 24 },
            { id: "chi", label: "Chicago", lat: 41.9, lon: -87.6, value: 31 },
            { id: "lis", label: "Lisbon", lat: 38.7, lon: -9.1, value: 18 },
            { id: "ber", label: "Berlin", lat: 52.5, lon: 13.4, value: 27 },
            { id: "nbo", label: "Nairobi", lat: -1.3, lon: 36.8, value: 22 },
            { id: "osa", label: "Osaka", lat: 34.7, lon: 135.5, value: 35 },
          ]}
        />
        <p className="absolute start-0 bottom-0 text-[13px] text-muted-foreground">14 openings today</p>
      </div>
    ),
  },
];

export function FeatureBento({ title = "A clinic that runs on time", tiles = defaultTiles, className, ...props }: FeatureBentoProps) {
  return (
    <section data-slot="feature-bento" className={cn("mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28", className)} {...props}>
      <h2 className="mb-10 max-w-lg text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{title}</h2>
      <div className="grid gap-3 md:grid-cols-6">
        {tiles.map((tile) => (
          <article key={tile.title} className={cn("flex min-w-0 flex-col overflow-hidden rounded-3xl bg-tray p-6 ring-1 ring-border/60 ring-inset", { 2: "md:col-span-2", 3: "md:col-span-3", 4: "md:col-span-4" }[tile.span ?? 2])}>
            <div className="h-60 min-w-0">{tile.scene}</div>
            <h3 className="mt-6 text-base font-medium">{tile.title}</h3>
            <p className="mt-1 max-w-md text-pretty text-muted-foreground">{tile.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
