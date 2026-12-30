import type { ComponentProps, ReactNode } from "react";
import { encodeQr } from "@/lib/qr";
import { cn } from "@/lib/utils";

export type QrCodeProps = Omit<ComponentProps<"div">, "children"> & {
  /** Link or text, up to 213 bytes. */
  value: string;
  /** Says what the code opens, such as "Join the guest Wi-Fi". */
  label: string;
  shape?: "dots" | "squares";
  /** Small mark for the middle. Error correction covers what it hides. */
  mark?: ReactNode;
};

/** Always dark on white, because many scanners cannot read inverted codes. */
export function QrCode({ className, value, label, shape = "dots", mark, ...props }: QrCodeProps) {
  const grid = encodeQr(value);
  const size = grid.length;
  const corner = (r: number, c: number) => (r < 7 && (c < 7 || c >= size - 7)) || (r >= size - 7 && c < 7);
  const middle = (size - 1) / 2;
  const hole = mark ? size * 0.12 : 0;
  let path = "";
  grid.forEach((row, r) =>
    row.forEach((on, c) => {
      if (!on || corner(r, c) || (Math.abs(r - middle) < hole && Math.abs(c - middle) < hole)) return;
      path += shape === "dots" ? `M${c + 0.06} ${r + 0.5}a.44.44 0 1 0 .88 0a.44.44 0 1 0-.88 0` : `M${c} ${r}h1v1h-1z`;
    }),
  );
  const round = shape === "dots";
  return (
    <div data-slot="qr-code" className={cn("relative aspect-square w-44 rounded-2xl border border-border bg-white p-3.5 text-black shadow-sm", className)} {...props}>
      <svg role="img" aria-label={label} viewBox={`0 0 ${size} ${size}`} className="size-full" shapeRendering={round ? undefined : "crispEdges"}>
        <path d={path} fill="currentColor" />
        {[[0, 0], [size - 7, 0], [0, size - 7]].map(([x = 0, y = 0]) => (
          <g key={`${x}-${y}`}>
            <rect x={x + 0.5} y={y + 0.5} width="6" height="6" rx={round ? 1.9 : 0} fill="none" stroke="currentColor" />
            <rect x={x + 2} y={y + 2} width="3" height="3" rx={round ? 1 : 0} fill="currentColor" />
          </g>
        ))}
      </svg>
      {mark ? <span className="absolute top-1/2 left-1/2 grid size-[18%] -translate-1/2 place-items-center [&_svg]:size-full">{mark}</span> : null}
    </div>
  );
}
