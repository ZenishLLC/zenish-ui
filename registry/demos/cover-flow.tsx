"use client";

import { CoverFlow } from "@/components/ui/cover-flow";

const albums = [
  { id: "a", title: "Low tide", detail: "Harbor Choir", hue: "--chart-1", d: "M0 60q25-14 50 0t50 0v40H0z" },
  { id: "b", title: "Paper birds", detail: "Ola & the Lanterns", hue: "--chart-4", d: "M10 70 50 20l40 50-40-14z" },
  { id: "c", title: "Slow trains", detail: "Birchwood", hue: "--chart-2", d: "M0 44h100v12H0zM18 20h14v60H18zM68 20h14v60H68z" },
  { id: "d", title: "Orchard", detail: "Mara Lind", hue: "--chart-3", d: "M50 14a30 30 0 1 1 0 60 30 30 0 0 1 0-60z" },
  { id: "e", title: "Night market", detail: "The Kiosk", hue: "--chart-5", d: "M20 80V38l30-20 30 20v42H60V56H40v24z" },
];

export default function CoverFlowDemo() {
  return (
    <CoverFlow
      aria-label="Albums"
      defaultIndex={2}
      className="max-w-md"
      items={albums.map((album) => ({
        ...album,
        cover: (
          <svg viewBox="0 0 100 100" aria-hidden>
            <rect width="100" height="100" fill={`color-mix(in oklab, var(${album.hue}) 32%, white)`} />
            <path d={album.d} fill={`var(${album.hue})`} />
          </svg>
        ),
      }))}
    />
  );
}
