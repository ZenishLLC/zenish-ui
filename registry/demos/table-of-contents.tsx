"use client";

import { useRef } from "react";
import { TableOfContents } from "@/components/ui/table-of-contents";

const sections = [
  { id: "toc-soil", label: "Pick the soil", text: "Use a loose mix with plenty of compost. Heavy clay holds water and rots the roots." },
  { id: "toc-light", label: "Find the light", text: "Six hours of direct sun is enough. A south-facing sill works through winter." },
  { id: "toc-water", label: "Water", text: "Wait until the top of the soil is dry, then water until it drains." },
  { id: "toc-harvest", label: "Harvest", text: "Cut above a pair of leaves. The plant splits there and grows back fuller." },
];

export default function TableOfContentsDemo() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="flex h-64 w-full max-w-md gap-5 overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm">
      <TableOfContents items={sections} container={box} className="w-32 shrink-0" />
      <div ref={box} tabIndex={0} role="region" aria-label="Growing basil" className="min-w-0 flex-1 overflow-y-auto rounded-md pe-1 outline-none focus-visible:outline-2 focus-visible:outline-ring">
        {sections.map((section) => (
          <section key={section.id} className="pb-8">
            <h3 id={section.id} className="font-medium">{section.label}</h3>
            <p className="mt-1 text-[13px]/5.5 text-muted-foreground">{section.text}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
