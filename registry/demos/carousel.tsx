"use client";

import { Carousel } from "@/components/ui/carousel";

const notes = [
  { quote: "We closed the books in two days instead of nine.", who: "Ada Okafor", role: "Finance lead, Fieldstone" },
  { quote: "Refunds used to be a meeting. Now they are a button.", who: "Tomás Vega", role: "Support manager, Harbor & Pine" },
  { quote: "The export just matches our ledger. Every time.", who: "Lee Chen", role: "Accountant, Ola Studio" },
];

export default function CarouselDemo() {
  return (
    <Carousel aria-label="Customer quotes" slideWidth="86%" className="max-w-88">
      {notes.map((note) => (
        <figure key={note.who} className="flex h-44 flex-col rounded-2xl border border-border bg-card p-5">
          <blockquote className="text-base text-balance">{note.quote}</blockquote>
          <figcaption className="mt-auto text-[13px]">
            <span className="block font-medium">{note.who}</span>
            <span className="text-muted-foreground">{note.role}</span>
          </figcaption>
        </figure>
      ))}
    </Carousel>
  );
}
