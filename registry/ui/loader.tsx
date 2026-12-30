import type { ComponentProps, CSSProperties } from "react";
import { cn } from "@/lib/utils";

const kinds = ["dots", "bars", "grid", "wave", "ring", "blocks"] as const;
export type LoaderKind = (typeof kinds)[number];
export const loaderKinds = kinds;
export type LoaderProps = Omit<ComponentProps<"span">, "children"> & { kind?: LoaderKind; /** Read to screen readers. */ label?: string };

const css = `@keyframes loader-dot{0%,70%,100%{opacity:.25;transform:translateY(0)}35%{opacity:1;transform:translateY(-28%)}}
@keyframes loader-bar{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}
@keyframes loader-cell{0%,60%,100%{opacity:.16}30%{opacity:1}}
@keyframes loader-block{0%,100%{transform:translate(0,0)}25%{transform:translate(110%,0)}50%{transform:translate(110%,110%)}75%{transform:translate(0,110%)}}`;

/** Six ways to wait. Inherits text color and scales with font size. */
export function Loader({ className, kind = "dots", label = "Loading", ...props }: LoaderProps) {
  const delay = (seconds: number) => ({ animationDelay: `${seconds}s` }) as CSSProperties;
  const body = {
    dots: [0, 1, 2].map((i) => <i key={i} className="size-[0.28em] animate-[loader-dot_1.1s_ease-in-out_infinite] rounded-full bg-current" style={delay(i * 0.14)} />),
    bars: [0, 1, 2, 3].map((i) => <i key={i} className="h-full w-[0.16em] animate-[loader-bar_0.9s_ease-in-out_infinite] rounded-full bg-current" style={delay(i * 0.12)} />),
    wave: Array.from({ length: 9 }, (_, i) => <i key={i} className="h-[70%] w-[0.09em] animate-[loader-bar_1.2s_ease-in-out_infinite] rounded-full bg-current" style={delay(i * 0.09)} />),
    grid: Array.from({ length: 9 }, (_, i) => <i key={i} className="size-[0.24em] animate-[loader-cell_1.3s_linear_infinite] rounded-[25%] bg-current" style={delay(((i % 3) + Math.floor(i / 3)) * 0.13)} />),
    ring: (
      <svg viewBox="0 0 24 24" fill="none" className="size-full animate-spin [animation-duration:0.9s]">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.6" opacity="0.18" />
        <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    ),
    blocks: [0, 1].map((i) => <i key={i} className="absolute top-[8%] left-[8%] size-[0.38em] animate-[loader-block_1.8s_var(--ease-in-out)_infinite] rounded-[22%] bg-current" style={delay(i * -0.9)} />),
  }[kind];
  const layout = { dots: "items-center justify-between", bars: "items-center justify-between", wave: "w-[1.6em] items-center justify-between", grid: "flex-wrap content-between justify-between", ring: "", blocks: "" }[kind];
  return (
    <span data-slot="loader" role="status" aria-label={label} className={cn("relative inline-flex size-[1em] shrink-0 text-2xl", layout, className)} {...props}>
      {body}
      <style href="zenish-loader" precedence="default">{css}</style>
    </span>
  );
}
