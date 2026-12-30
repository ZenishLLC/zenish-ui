"use client";

import { Lightbox } from "@/components/ui/lightbox";

const shots = [
  { id: "bowl", alt: "A blue bowl on a table", caption: "Bowl, stoneware, 18 cm", hue: "--chart-1", d: "M22 48h56c0 18-12 28-28 28S22 66 22 48z" },
  { id: "vase", alt: "A teal vase", caption: "Vase, porcelain, 24 cm", hue: "--chart-2", d: "M42 18h16v12c14 8 16 34 4 48H38C26 64 28 38 42 30z" },
  { id: "plate", alt: "An amber plate seen from above", caption: "Plate, stoneware, 26 cm", hue: "--chart-3", d: "M50 18a32 32 0 1 1 0 64 32 32 0 0 1 0-64zm0 12a20 20 0 1 0 0 40 20 20 0 0 0 0-40z" },
  { id: "cup", alt: "A red cup with a handle", caption: "Cup, earthenware, 9 cm", hue: "--chart-4", d: "M28 32h36v8h6c12 0 12 22-2 22h-6c-3 8-8 12-16 12-12 0-18-10-18-24z" },
  { id: "jug", alt: "A violet jug", caption: "Jug, porcelain, 21 cm", hue: "--chart-5", d: "M36 22h26l4 10-6 6c10 12 8 32-2 40H38c-12-10-12-32-2-42z" },
  { id: "dish", alt: "A small blue dish", caption: "Dish, stoneware, 12 cm", hue: "--chart-1", d: "M18 50h64l-10 20H28z" },
];

export default function LightboxDemo() {
  return (
    <Lightbox
      className="max-w-80"
      items={shots.map((shot) => ({
        id: shot.id,
        alt: shot.alt,
        caption: shot.caption,
        content: (
          <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <rect width="100" height="100" fill={`color-mix(in oklab, var(${shot.hue}) 16%, white)`} />
            <path d="M0 74h100v26H0z" fill={`color-mix(in oklab, var(${shot.hue}) 28%, white)`} />
            <path d={shot.d} fill={`var(${shot.hue})`} fillRule="evenodd" />
          </svg>
        ),
      }))}
    />
  );
}
