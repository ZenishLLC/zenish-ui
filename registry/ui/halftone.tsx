"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type HalftoneProps = {
  /** An image URL on your own site, or a function that paints a square canvas. */
  source: string | ((pen: CanvasRenderingContext2D, size: number) => void);
  /** Describes the picture. */
  alt: string;
  /** Dots across. */
  dots?: number;
  className?: string;
};

/** Rebuilds a picture from dots in the current text color. On a dark surface the dots carry the light instead, so the picture never turns into a negative. */
export function Halftone({ source, alt, dots = 56, className }: HalftoneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const paint = useRef(source);
  useEffect(() => {
    paint.current = source;
  });
  useEffect(() => {
    const canvas = ref.current;
    const pen = canvas?.getContext("2d");
    const sample = document.createElement("canvas");
    const reader = sample.getContext("2d", { willReadFrequently: true });
    if (!canvas || !pen || !reader) return;
    sample.width = sample.height = dots;
    let live = true;
    const draw = () => {
      if (!live) return;
      const { data } = reader.getImageData(0, 0, dots, dots);
      const scale = Math.min(devicePixelRatio, 2);
      const size = canvas.clientWidth * scale;
      canvas.width = canvas.height = size;
      const step = size / dots;
      pen.fillStyle = getComputedStyle(canvas).color;
      // One painted pixel tells whether the text color is light.
      pen.fillRect(0, 0, 1, 1);
      const onDark = pen.getImageData(0, 0, 1, 1).data[0]! > 140;
      pen.clearRect(0, 0, canvas.width, canvas.height);
      for (let y = 0; y < dots; y++) {
        for (let x = 0; x < dots; x++) {
          const at = (y * dots + x) * 4;
          const light = (data[at]! * 0.299 + data[at + 1]! * 0.587 + data[at + 2]! * 0.114) / 255;
          const radius = step * 0.62 * Math.sqrt((onDark ? light : 1 - light) * (data[at + 3]! / 255));
          if (radius < 0.3) continue;
          pen.beginPath();
          pen.arc((x + 0.5) * step, (y + 0.5) * step, radius, 0, 7);
          pen.fill();
        }
      }
    };
    const image = new Image();
    if (typeof paint.current === "function") paint.current(reader, dots);
    else {
      image.onload = () => {
        const side = Math.min(image.width, image.height);
        reader.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, dots, dots);
        draw();
      };
      image.src = paint.current;
    }
    const resize = new ResizeObserver(draw);
    resize.observe(canvas);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => {
      live = false;
      resize.disconnect();
      theme.disconnect();
    };
  }, [dots]);
  return <canvas ref={ref} role="img" aria-label={alt} data-slot="halftone" className={cn("aspect-square w-full", className)} />;
}
