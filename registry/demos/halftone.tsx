"use client";

import { Halftone } from "@/components/ui/halftone";

/** Paints a moonlit hill. Pass an image URL to use a photo. */
function scene(pen: CanvasRenderingContext2D, size: number) {
  const sky = pen.createLinearGradient(0, 0, 0, size);
  sky.addColorStop(0, "#555");
  sky.addColorStop(0.75, "#eee");
  pen.fillStyle = sky;
  pen.fillRect(0, 0, size, size);
  const moon = pen.createRadialGradient(size * 0.62, size * 0.3, 0, size * 0.66, size * 0.34, size * 0.2);
  moon.addColorStop(0, "#fff");
  moon.addColorStop(1, "#bbb");
  pen.fillStyle = moon;
  pen.beginPath();
  pen.arc(size * 0.66, size * 0.34, size * 0.17, 0, 7);
  pen.fill();
  ["#8a8a8a", "#4c4c4c", "#111"].forEach((shade, i) => {
    pen.fillStyle = shade;
    pen.beginPath();
    pen.moveTo(0, size);
    for (let x = 0; x <= size; x++) pen.lineTo(x, size * (0.62 + i * 0.12) + Math.sin((x / size) * (5 + i * 2) + i * 2) * size * 0.06);
    pen.lineTo(size, size);
    pen.fill();
  });
}

export default function HalftoneDemo() {
  return (
    <div className="w-72 overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
      <Halftone source={scene} alt="A full moon over three hills" />
    </div>
  );
}
