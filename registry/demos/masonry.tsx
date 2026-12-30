"use client";

import { Masonry } from "@/components/ui/masonry";

const notes = [
  { id: "1", text: "Ask about the green door.", hue: "--chart-2", tall: 72 },
  { id: "2", text: "Terrazzo sample arrives Thursday. Check it in daylight before saying yes.", hue: "--chart-3", tall: 0 },
  { id: "3", text: "Oak, not ash.", hue: "--chart-1", tall: 96 },
  { id: "4", text: "Window seat: 46 cm deep, storage below, two cushions.", hue: "--chart-4", tall: 0 },
  { id: "5", text: "Brass or steel?", hue: "--chart-5", tall: 54 },
  { id: "6", text: "The baker on Pier Street uses the lamp we want. He bought it in Porto.", hue: "--chart-1", tall: 0 },
  { id: "7", text: "Shelf height 32 cm.", hue: "--chart-2", tall: 0 },
];

export default function MasonryDemo() {
  return (
    <Masonry items={notes} getId={(note) => note.id} columnWidth={130} gap={8} className="max-w-md">
      {(note) => (
        <div className="overflow-hidden rounded-xl border border-border bg-card text-[13px]/5 shadow-xs">
          {note.tall ? <div style={{ height: note.tall, background: `color-mix(in oklab, var(${note.hue}) 45%, white)` }} /> : null}
          <p className="p-3">{note.text}</p>
        </div>
      )}
    </Masonry>
  );
}
