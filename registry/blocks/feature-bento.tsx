"use client";

import { CalendarIcon, CreditCardIcon, DatabaseIcon, MailIcon } from "lucide-react";
import { useRef, type ComponentProps, type ReactNode } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { DotMap } from "@/components/charts/dot-map";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Beam } from "@/components/ui/beam";
import { Reactions } from "@/components/ui/reactions";
import { cn } from "@/lib/utils";

export type BentoTile = { title: string; text: string; scene: ReactNode; /** Columns out of six on wide screens. */ span?: 2 | 3 | 4 };
export type FeatureBentoProps = Omit<ComponentProps<"section">, "title"> & { title?: string; tiles?: BentoTile[] };

const node = "relative z-1 grid size-12 place-items-center rounded-2xl border border-border bg-card text-muted-foreground shadow-md [&_svg]:size-5";

function Connections() {
  const box = useRef<HTMLDivElement>(null);
  const mail = useRef<HTMLDivElement>(null);
  const calendar = useRef<HTMLDivElement>(null);
  const pay = useRef<HTMLDivElement>(null);
  const hub = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} aria-hidden className="relative mx-auto flex h-full max-w-md items-center justify-between px-2 sm:px-6">
      <Beam container={box} from={mail} to={hub} curve={36} />
      <Beam container={box} from={calendar} to={hub} delay={0.9} />
      <Beam container={box} from={pay} to={hub} curve={-36} delay={1.7} />
      <div className="flex flex-col gap-5">
        <div ref={mail} className={node}><MailIcon /></div>
        <div ref={calendar} className={node}><CalendarIcon /></div>
        <div ref={pay} className={node}><CreditCardIcon /></div>
      </div>
      <div ref={hub} className={cn(node, "size-18 rounded-3xl bg-primary text-primary-foreground [&_svg]:size-7")}><DatabaseIcon /></div>
    </div>
  );
}

const hours = ["8", "9", "10", "11", "12", "1", "2", "3", "4", "5"].map((hour, i) => ({ hour, visits: [12, 26, 41, 38, 22, 30, 57, 49, 33, 18][i]! }));
const defaultTiles: BentoTile[] = [
  { span: 4, title: "One record for each patient", text: "Mail, bookings and payments land in the same place, minutes after they happen.", scene: <Connections /> },
  {
    span: 2,
    title: "Notes your team can answer",
    text: "Ask a question on a chart, not in a hallway.",
    scene: (
      <div className="flex h-full flex-col justify-end gap-3 px-1">
        <div className="rounded-2xl rounded-es-md border border-border bg-card p-3.5 shadow-sm">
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
        <Badge tone="success" dot="pulse" className="absolute start-1 bottom-1">14 openings today</Badge>
      </div>
    ),
  },
];

export function FeatureBento({ title = "A clinic that runs on time", tiles = defaultTiles, className, ...props }: FeatureBentoProps) {
  return (
    <section data-slot="feature-bento" className={cn("mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28", className)} {...props}>
      <h2 className="mb-10 max-w-lg text-4xl/[1.08] font-medium tracking-[-0.03em] text-balance">{title}</h2>
      <div className="grid gap-3 md:grid-cols-6">
        {tiles.map((tile) => (
          <article key={tile.title} className={cn("flex min-w-0 flex-col overflow-hidden rounded-3xl bg-tray p-6 ring-1 ring-border/60 ring-inset", { 2: "md:col-span-2", 3: "md:col-span-3", 4: "md:col-span-4" }[tile.span ?? 2])}>
            <div className="h-60 min-w-0">{tile.scene}</div>
            <h3 className="mt-7 text-lg/6 font-medium tracking-tight">{tile.title}</h3>
            <p className="mt-1.5 max-w-md text-pretty text-muted-foreground">{tile.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
