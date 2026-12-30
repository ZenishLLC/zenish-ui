"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type FolderProps = {
  name: string;
  detail?: string;
  /** Up to three sheets that rise when it opens. */
  sheets?: ReactNode[];
  color?: string;
  onOpen?: () => void;
  className?: string;
};

const pose = ["-rotate-8 -translate-x-[24%]", "rotate-2", "rotate-10 translate-x-[24%]"];

/** Papers lift out on hover, focus or press. */
export function Folder({ name, detail, sheets = [], color = "var(--chart-1)", onOpen, className }: FolderProps) {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      data-slot="folder"
      onClick={onOpen}
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      className={cn("group flex w-44 cursor-default flex-col items-center rounded-2xl p-2 outline-none focus-visible:outline-2 focus-visible:outline-ring", className)}
    >
      <span aria-hidden className="relative block aspect-[5/4] w-full [perspective:600px]">
        <svg viewBox="0 0 160 118" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[88%] w-full">
          <path d="M0 14A12 12 0 0 1 12 2h38c5 0 8 2 11 6l4 6c2 3 5 4 8 4h75a12 12 0 0 1 12 12v76a12 12 0 0 1-12 12H12a12 12 0 0 1-12-12z" fill={`color-mix(in oklab, ${color} 74%, black)`} />
        </svg>
        {sheets.slice(0, 3).map((sheet, i) => (
          <span
            key={i}
            className={cn("absolute bottom-[12%] left-1/2 block h-[72%] w-[54%] -ms-[27%] origin-bottom overflow-hidden rounded-lg border border-black/8 bg-white text-black shadow-md transition-transform duration-500 ease-spring", open ? cn(pose[i], "-translate-y-[34%]") : "translate-y-0")}
            style={{ transitionDelay: `${i * 35}ms` }}
          >
            {sheet}
          </span>
        ))}
        <span
          className={cn("absolute inset-x-0 bottom-0 block h-[66%] origin-bottom rounded-2xl rounded-t-lg shadow-[inset_0_1.5px_0_rgb(255_255_255/0.35),0_4px_10px_-4px_rgb(0_0_0/0.3)] transition-transform duration-500 ease-out", open && "[transform:rotateX(-24deg)]")}
          style={{ background: `linear-gradient(color-mix(in oklab, ${color} 90%, white), ${color})` }}
        />
      </span>
      <span className="mt-3 max-w-full truncate font-medium">{name}</span>
      {detail ? <span className="text-[13px] text-muted-foreground">{detail}</span> : null}
    </button>
  );
}
