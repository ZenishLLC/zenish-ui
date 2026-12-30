"use client";

import { type ComponentProps, type ReactNode, useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Sample product pictures for the store blocks, drawn for this library. Swap them for photos by passing `image`.
 * Their colors belong to the objects, so they stay the same in dark mode.
 */
export type ProductArtName = "kettle" | "cups" | "board" | "carafe" | "bowl" | "apron" | "tray" | "butter-dish" | "mortar";

const mix = (color: string, amount: number, other: "black" | "white") => `color-mix(in oklab, ${color}, ${other} ${amount}%)`;

/** Wall, table and object color. */
const scenes: Record<ProductArtName, [wall: string, table: string, object: string]> = {
  kettle: ["oklch(0.86 0.018 75)", "oklch(0.8 0.026 70)", "oklch(0.37 0.008 260)"],
  cups: ["oklch(0.8 0.028 150)", "oklch(0.73 0.034 150)", "oklch(0.93 0.014 85)"],
  board: ["oklch(0.88 0.008 90)", "oklch(0.81 0.012 85)", "oklch(0.74 0.075 70)"],
  carafe: ["oklch(0.79 0.032 235)", "oklch(0.72 0.036 235)", "oklch(0.96 0.008 220)"],
  bowl: ["oklch(0.83 0.04 55)", "oklch(0.76 0.05 50)", "oklch(0.44 0.02 250)"],
  apron: ["oklch(0.9 0.01 95)", "oklch(0.9 0.01 95)", "oklch(0.58 0.045 245)"],
  tray: ["oklch(0.84 0.014 110)", "oklch(0.84 0.014 110)", "oklch(0.45 0.062 50)"],
  "butter-dish": ["oklch(0.87 0.045 90)", "oklch(0.8 0.055 88)", "oklch(0.95 0.012 90)"],
  mortar: ["oklch(0.8 0.012 60)", "oklch(0.73 0.018 55)", "oklch(0.31 0.006 60)"],
};
const walnut = "oklch(0.47 0.07 50)";

export type ProductArtProps = Omit<ComponentProps<"svg">, "name"> & {
  name: ProductArtName;
  /** Repaints the object, for color choices. */
  color?: string;
};

export function ProductArt({ name, color, className, viewBox = "0 0 400 480", ...props }: ProductArtProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [wall, table, base] = scenes[name];
  const main = color ?? base;
  const flat = wall === table;
  const paint = (key: string) => `url(#${id}${key})`;

  /** Light falls from the left, so every round shape gets the same three stops. */
  const round = (key: string, tone: string) => (
    <linearGradient key={key} id={`${id}${key}`}>
      <stop offset="0" stopColor={mix(tone, 10, "black")} />
      <stop offset="0.2" stopColor={mix(tone, 24, "white")} />
      <stop offset="0.52" stopColor={tone} />
      <stop offset="1" stopColor={mix(tone, 32, "black")} />
    </linearGradient>
  );
  const shadow = (cx: number, cy: number, rx: number, ry = 11) => (
    <g filter={paint("blur")}>
      <ellipse cx={cx + 26} cy={cy + 3} rx={rx * 1.12} ry={ry * 1.25} fill="black" opacity="0.2" />
      <ellipse cx={cx + 4} cy={cy} rx={rx} ry={ry * 0.6} fill="black" opacity="0.34" />
    </g>
  );

  const objects: Record<ProductArtName, () => ReactNode> = {
    kettle: () => (
      <>
        {shadow(200, 352, 82)}
        <path d="M254 232C318 216 326 318 262 324" fill="none" stroke={paint("wood")} strokeWidth="14" strokeLinecap="round" />
        <path d="M144 326C84 322 116 214 84 186q-6-5-16-4" fill="none" stroke={mix(main, 26, "black")} strokeWidth="13" strokeLinecap="round" />
        <path d="M142 322C88 316 118 212 85 183q-6-5-16-4" fill="none" stroke={mix(main, 14, "white")} strokeWidth="4" strokeLinecap="round" />
        <path d="M126 344 147 216q2-10 12-10h82q10 0 12 10l21 128q1 12-11 12H137q-12 0-11-12Z" fill={paint("main")} />
        <path d="M153 207q47-34 94 0Z" fill={paint("main")} />
        <path d="M150 210h100" stroke={mix(main, 40, "black")} strokeWidth="2" />
        <path d="M152 212h96" stroke={mix(main, 34, "white")} strokeWidth="1.2" opacity="0.7" />
        <rect x="195" y="178" width="10" height="13" fill={mix(main, 30, "black")} />
        <ellipse cx="200" cy="174" rx="15" ry="10" fill={paint("wood")} />
        <path d="M160 226 145 338" stroke="white" strokeWidth="7" strokeLinecap="round" opacity="0.13" />
      </>
    ),
    cups: () => {
      const cup = (x: number, y: number, inside: string) => (
        <g transform={`translate(${x} ${y})`}>
          <path d="M96 24c40-8 42 44-4 42" fill="none" stroke={mix(main, 16, "black")} strokeWidth="10" />
          <path d="M96 24c40-8 42 44-4 42" fill="none" stroke={mix(main, 4, "black")} strokeWidth="5" />
          <path d="M0 0h104l-9 82q-2 16-20 16H29Q11 98 9 82Z" fill={paint("main")} />
          <path d="M4 56h96l-4 26q-2 16-20 16H28Q10 98 8 82Z" fill="oklch(0.62 0.05 60)" opacity="0.5" />
          <ellipse cx="52" cy="0" rx="52" ry="12" fill={mix(main, 6, "white")} />
          <ellipse cx="52" cy="1" rx="46" ry="9" fill={inside} />
          {[[14, 28], [30, 44], [47, 22], [66, 38], [82, 24], [58, 50], [22, 16], [76, 46], [40, 34], [90, 40]].map(([cx, cy]) => (
            <circle key={`${cx}${cy}`} cx={cx} cy={cy} r="1.1" fill="oklch(0.45 0.03 60)" opacity="0.6" />
          ))}
        </g>
      );
      return (
        <>
          {shadow(244, 330, 56, 9)}
          {cup(192, 232, mix(main, 26, "black"))}
          {shadow(154, 362, 58, 10)}
          {cup(98, 262, "oklch(0.33 0.05 50)")}
          <ellipse cx="146" cy="262" rx="30" ry="4.5" fill="oklch(0.62 0.08 62)" opacity="0.8" />
        </>
      );
    },
    board: () => (
      <>
        {shadow(204, 366, 92, 9)}
        <g transform="rotate(4 200 360)">
          <path d="M116 176q0-14 14-14h42v-48q0-16 16-16h24q16 0 16 16v48h42q14 0 14 14v176q0 14-14 14H130q-14 0-14-14Z" fill={mix(main, 30, "black")} transform="translate(7 2)" />
          <clipPath id={`${id}board`}>
            <path d="M116 176q0-14 14-14h42v-48q0-16 16-16h24q16 0 16 16v48h42q14 0 14 14v176q0 14-14 14H130q-14 0-14-14Z" />
          </clipPath>
          <g clipPath={paint("board")}>
            <rect x="110" y="90" width="180" height="280" fill={main} />
            {Array.from({ length: 48 }, (_, i) => {
              const x = 112 + (i % 6) * 30;
              const y = 98 + Math.floor(i / 6) * 34;
              const tone = (i * 7 + Math.floor(i / 6) * 3) % 5;
              return (
                <g key={i}>
                  <rect x={x} y={y} width="29.2" height="33.2" fill={tone < 2 ? mix(main, 9 + tone * 7, "black") : mix(main, (tone - 2) * 10, "white")} />
                  <path d={`M${x} ${y + 26}q14-${10 + tone * 2} 29-4M${x} ${y + 17}q14-${9 + tone * 2} 29-3M${x} ${y + 8}q14-6 29-2`} stroke={mix(main, 38, "black")} strokeWidth="0.7" fill="none" opacity="0.35" />
                </g>
              );
            })}
            <rect x="110" y="90" width="180" height="280" fill={paint("sheen")} />
          </g>
          <circle cx="200" cy="124" r="9" fill={wall} />
          <path d="M191 124a9 9 0 0 1 18 0" fill="none" stroke={mix(main, 48, "black")} strokeWidth="2" />
        </g>
      </>
    ),
    carafe: () => (
      <>
        {shadow(200, 354, 70)}
        <ellipse cx="238" cy="362" rx="56" ry="7" fill="oklch(0.6 0.1 50)" opacity="0.35" filter={paint("blur")} />
        <clipPath id={`${id}glass`}>
          <path d="M164 142h72l-12 62c0 24 52 52 52 104 0 34-12 46-34 46h-84c-22 0-34-12-34-46 0-52 52-80 52-104Z" />
        </clipPath>
        <g clipPath={paint("glass")}>
          <rect x="110" y="130" width="180" height="230" fill={main} opacity="0.42" />
          <rect x="110" y="282" width="180" height="80" fill="oklch(0.3 0.055 45)" opacity="0.93" />
          <ellipse cx="200" cy="282" rx="76" ry="9" fill="oklch(0.44 0.075 50)" />
          {[132, 146, 162, 180, 200, 220, 238, 254, 268].map((x) => (
            <path key={x} d={`M${200 + (x - 200) * 0.36} 206C${200 + (x - 200) * 0.5} 250 ${x} 262 ${x} 356`} stroke="white" strokeWidth="1.6" fill="none" opacity="0.32" />
          ))}
          <path d="M142 300c0-40 32-58 42-84" stroke="white" strokeWidth="9" strokeLinecap="round" fill="none" opacity="0.55" />
        </g>
        <path d="M164 142h72l-12 62c0 24 52 52 52 104 0 34-12 46-34 46h-84c-22 0-34-12-34-46 0-52 52-80 52-104Z" fill="none" stroke="white" strokeWidth="2" opacity="0.7" />
        <path d="M172 186h56l-4 26h-48Z" fill={paint("wood")} />
        <path d="M171 190h58M176 208h48" stroke="oklch(0.3 0.05 45)" strokeWidth="2.5" opacity="0.6" />
        <ellipse cx="200" cy="142" rx="36" ry="6" fill="white" opacity="0.5" />
      </>
    ),
    bowl: () => (
      <>
        {shadow(200, 354, 62)}
        <path d="M160 340h80l-5 16h-70Z" fill={mix(main, 36, "black")} />
        <path d="M96 244c2 62 46 100 104 100s102-38 104-100Z" fill={paint("main")} />
        <path d="M96 244c1 24 7 40 17 54 18-10 30 8 48-2s26 14 44 4 32 8 50-4 24 2 36-6c8-12 12-28 13-46Z" fill={mix(main, 58, "white")} opacity="0.34" />
        <ellipse cx="200" cy="244" rx="104" ry="24" fill={mix(main, 42, "white")} />
        <ellipse cx="200" cy="246" rx="96" ry="19" fill={mix(main, 34, "black")} />
        <path d="M108 250c16 14 52 17 92 17s76-3 92-17c-18-4-52-7-92-7s-74 3-92 7Z" fill={mix(main, 12, "white")} opacity="0.55" />
      </>
    ),
    apron: () => (
      <>
        <g filter={paint("blur")} opacity="0.22">
          <path d="M176 140h72l10 60 40 14-6 178H134l-6-178 40-14Z" transform="translate(12 12)" />
        </g>
        <path d="M170 146c0-68 60-68 60 0" fill="none" stroke={mix(main, 14, "black")} strokeWidth="6" />
        <circle cx="200" cy="92" r="6" fill={walnut} />
        <path d="M164 142h72c0 36 12 56 48 64l-6 176q0 8-8 8H130q-8 0-8-8l-6-176c36-8 48-28 48-64Z" fill={main} />
        <path d="M116 206c-22 40-26 70-20 128M284 206c22 40 26 70 20 128" fill="none" stroke={mix(main, 14, "black")} strokeWidth="5" strokeLinecap="round" />
        <path d="M164 142h72c0 36 12 56 48 64l-6 176q0 8-8 8h-30c6-80-2-140-26-176-16-24-44-40-50-72Z" fill="black" opacity="0.07" />
        <path d="M150 214c-6 60-8 110-6 174M252 218c8 50 8 110 4 170M176 160c-4 20-12 36-20 46" stroke="black" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.07" />
        <path d="M152 262h96v56q0 8-8 8h-80q-8 0-8-8Z" fill={mix(main, 7, "white")} />
        <path d="M156 268h88M200 262v64M168 150h64M128 382h144" stroke="white" strokeWidth="1.4" strokeDasharray="4 3" opacity="0.5" fill="none" />
      </>
    ),
    tray: () => (
      <g transform="rotate(-14 200 250)">
        <rect x="100" y="166" width="212" height="180" rx="34" fill="black" opacity="0.3" filter={paint("blur")} />
        <rect x="92" y="152" width="212" height="180" rx="34" fill={mix(main, 12, "white")} />
        <rect x="104" y="164" width="188" height="156" rx="25" fill={mix(main, 14, "black")} />
        <g stroke={mix(main, 40, "black")} strokeWidth="1" fill="none" opacity="0.38">
          {[180, 196, 208, 226, 244, 254, 272, 290, 304].map((y, i) => (
            <path key={y} d={`M106 ${y}c48-${4 + (i % 3) * 4} 90 ${6 + (i % 2) * 6} 184-${2 + (i % 4) * 2}`} />
          ))}
        </g>
        <path d="M104 190q0-26 25-26h138q25 0 25 26" fill="none" stroke="black" strokeWidth="5" opacity="0.2" />
        <g fill="none" stroke="oklch(0.82 0.08 88)" strokeWidth="7">
          <circle cx="160" cy="222" r="17" />
          <path d="m172 234 40 38m-14-13 10-10m0 20 9-9" strokeLinecap="round" />
        </g>
        <circle cx="246" cy="214" r="14" fill="oklch(0.8 0.01 250)" />
        <circle cx="246" cy="214" r="10.5" fill="none" stroke="oklch(0.66 0.01 250)" strokeWidth="1.2" />
        <circle cx="262" cy="236" r="12" fill="oklch(0.7 0.085 62)" />
        <circle cx="262" cy="236" r="9" fill="none" stroke="oklch(0.56 0.08 58)" strokeWidth="1.2" />
      </g>
    ),
    "butter-dish": () => (
      <>
        {shadow(200, 344, 108, 12)}
        <path d="M86 322h228l-10 16q-4 8-14 8H110q-10 0-14-8Z" fill={paint("main")} />
        <rect x="82" y="314" width="236" height="11" rx="5.5" fill={mix(main, 5, "white")} />
        <path d="M112 314v-54q0-28 28-28h120q28 0 28 28v54Z" fill={paint("main")} />
        <path d="M112 276h176v38H112Z" fill="oklch(0.55 0.06 240)" opacity="0.82" />
        <path d="M112 276h176" stroke="oklch(0.42 0.05 240)" strokeWidth="1.4" opacity="0.6" />
        <rect x="183" y="214" width="34" height="19" rx="9" fill={paint("main")} />
        <path d="M130 258q0-12 14-12h44" stroke="white" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.75" />
      </>
    ),
    mortar: () => (
      <>
        {shadow(200, 354, 78)}
        <path d="m228 234 50-104" stroke={mix(walnut, 24, "black")} strokeWidth="25" strokeLinecap="round" />
        <path d="m224 232 50-104" stroke={walnut} strokeWidth="19" strokeLinecap="round" />
        <path d="m220 226 46-94" stroke="white" strokeWidth="3.5" strokeLinecap="round" opacity="0.2" />
        <path d="M150 334h100l12 22H138Z" fill={paint("main")} />
        <path d="M104 230h192c0 62-26 108-58 108h-76c-32 0-58-46-58-108Z" fill={paint("main")} />
        <ellipse cx="200" cy="230" rx="96" ry="21" fill={mix(main, 22, "white")} />
        <ellipse cx="200" cy="232" rx="84" ry="16" fill={mix(main, 46, "black")} />
        <path d="M206 246c4-14 10-24 20-26l16 6c2 10-4 18-14 22Z" fill={walnut} />
        <path d="M126 252c4 34 14 58 26 72" stroke="white" strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.12" />
      </>
    ),
  };

  return (
    <svg data-slot="product-art" aria-hidden viewBox={viewBox} preserveAspectRatio="xMidYMid slice" className={cn("block size-full", className)} {...props}>
      <defs>
        {round("main", main)}
        {round("wood", walnut)}
        <linearGradient id={`${id}sheen`} x2="1" y2="1">
          <stop stopColor="white" stopOpacity="0.16" />
          <stop offset="0.5" stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor="black" stopOpacity="0.14" />
        </linearGradient>
        <radialGradient id={`${id}light`} cx="0.24" cy="0.16" r="1">
          <stop stopColor="white" stopOpacity="0.42" />
          <stop offset="0.55" stopColor="white" stopOpacity="0.04" />
          <stop offset="1" stopColor="black" stopOpacity="0.1" />
        </radialGradient>
        <filter id={`${id}blur`} x="-30%" y="-80%" width="160%" height="260%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      <rect x="-200" y="-200" width="800" height="880" fill={wall} />
      {flat ? null : <rect x="-200" y="318" width="800" height="400" fill={table} />}
      <rect x="-200" y="-200" width="800" height="880" fill={paint("light")} />
      {objects[name]()}
    </svg>
  );
}
