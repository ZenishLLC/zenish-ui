"use client";

const tokens = ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5"];

export type ConfettiOptions = {
  /** Where it bursts from: an element, or a point in the window. */
  from?: Element | { x: number; y: number };
  count?: number;
  /** CSS colors. Defaults to the chart colors. */
  colors?: string[];
};

/** Call it from an event: `confetti({ from: event.currentTarget })`. Does nothing under reduced motion. */
export function confetti({ from, count = 80, colors }: ConfettiOptions = {}) {
  if (typeof window === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = from instanceof Element ? from.getBoundingClientRect() : undefined;
  const origin = box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : ((from as { x: number; y: number } | undefined) ?? { x: innerWidth / 2, y: innerHeight * 0.6 });
  const canvas = document.createElement("canvas");
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = innerWidth * scale;
  canvas.height = innerHeight * scale;
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "fixed", inset: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: "90" });
  document.body.append(canvas);
  const pen = canvas.getContext("2d");
  if (!pen) return canvas.remove();
  pen.scale(scale, scale);
  const root = getComputedStyle(document.documentElement);
  const paint = colors ?? tokens.map((token) => root.getPropertyValue(token).trim() || "currentColor");
  const pieces = Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
    const speed = 5 + Math.random() * 10;
    return { x: origin.x, y: origin.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, turn: Math.random() * 6, spin: (Math.random() - 0.5) * 0.35, flip: Math.random() * 6, size: 5 + Math.random() * 5, round: i % 3 === 0, color: paint[i % paint.length]!, life: 1 };
  });
  let last = performance.now();
  const draw = (now: number) => {
    const step = Math.min(2.5, (now - last) / 16.7);
    last = now;
    pen.clearRect(0, 0, innerWidth, innerHeight);
    let alive = false;
    for (const p of pieces) {
      p.vx *= 0.975 ** step;
      p.vy = p.vy * 0.975 ** step + 0.32 * step;
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.turn += p.spin * step;
      p.flip += 0.16 * step;
      p.life -= 0.0095 * step;
      if (p.life <= 0 || p.y > innerHeight + 20) continue;
      alive = true;
      pen.save();
      pen.globalAlpha = Math.min(1, p.life * 3);
      pen.translate(p.x, p.y);
      pen.rotate(p.turn);
      pen.scale(1, Math.cos(p.flip));
      pen.fillStyle = p.color;
      pen.beginPath();
      if (p.round) pen.arc(0, 0, p.size / 2, 0, 7);
      else pen.roundRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66, 1.5);
      pen.fill();
      pen.restore();
    }
    if (alive) requestAnimationFrame(draw);
    else canvas.remove();
  };
  requestAnimationFrame(draw);
}
