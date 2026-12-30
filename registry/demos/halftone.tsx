"use client";

import { Halftone } from "@/components/ui/halftone";

/** Paints a vase and a bowl lit from the left. Pass an image URL to use a photo. */
function scene(pen: CanvasRenderingContext2D, size: number) {
  const at = (n: number) => n * size;
  const wall = pen.createLinearGradient(0, 0, size, size);
  wall.addColorStop(0, "#fff");
  wall.addColorStop(1, "#b5b5b5");
  pen.fillStyle = wall;
  pen.fillRect(0, 0, size, size);
  pen.fillStyle = "#8f8f8f";
  pen.fillRect(0, at(0.74), size, at(0.26));
  const shade = (from: number, to: number) => {
    const light = pen.createLinearGradient(at(from), 0, at(to), 0);
    light.addColorStop(0, "#9a9a9a");
    light.addColorStop(0.28, "#efefef");
    light.addColorStop(1, "#0c0c0c");
    return light;
  };
  pen.fillStyle = shade(0.16, 0.56);
  pen.beginPath();
  pen.moveTo(at(0.29), at(0.14));
  pen.lineTo(at(0.43), at(0.14));
  pen.bezierCurveTo(at(0.41), at(0.32), at(0.57), at(0.36), at(0.57), at(0.56));
  pen.bezierCurveTo(at(0.57), at(0.74), at(0.46), at(0.82), at(0.36), at(0.82));
  pen.bezierCurveTo(at(0.26), at(0.82), at(0.15), at(0.74), at(0.15), at(0.56));
  pen.bezierCurveTo(at(0.15), at(0.36), at(0.31), at(0.32), at(0.29), at(0.14));
  pen.fill();
  pen.fillStyle = shade(0.56, 0.9);
  pen.beginPath();
  pen.arc(at(0.73), at(0.64), at(0.17), 0, Math.PI);
  pen.fill();
}

export default function HalftoneDemo() {
  return (
    <div className="w-72 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <Halftone source={scene} alt="A vase and a bowl" />
    </div>
  );
}
