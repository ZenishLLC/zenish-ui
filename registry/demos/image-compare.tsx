"use client";

import { ImageCompare } from "@/components/ui/image-compare";

/** A drawn landscape stands in for a photo. */
function Scene({ night = false }: { night?: boolean }) {
  const mix = (token: string, amount: number) => `color-mix(in oklab, var(${token}) ${amount}%, ${night ? "black" : "white"})`;
  return (
    <svg viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden>
      <rect width="360" height="240" fill={mix("--chart-1", night ? 26 : 34)} />
      <circle cx="262" cy="74" r="26" fill={mix("--chart-3", night ? 40 : 88)} />
      <path d="M0 150 84 92l58 40 66-62 152 94v76H0z" fill={mix("--chart-1", night ? 40 : 62)} />
      <path d="M0 186c70-34 128-16 190-4s110-8 170-22v80H0z" fill={mix("--chart-2", night ? 32 : 78)} />
      <path d="M0 214c90-22 200 4 360-16v42H0z" fill={mix("--chart-2", night ? 20 : 96)} />
    </svg>
  );
}

export default function ImageCompareDemo() {
  return <ImageCompare className="max-w-96" beforeLabel="Day" afterLabel="Night" before={<Scene />} after={<Scene night />} defaultValue={56} />;
}
