"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type LightboxItem = {
  id: string;
  /** Describes the picture for people who cannot see it. */
  alt: string;
  /** An image URL, or any element that fills its box. */
  src?: string;
  content?: ReactNode;
  caption?: string;
};
export type LightboxProps = { items: LightboxItem[]; /** Thumbnails per row on wide screens. */ columns?: 2 | 3 | 4; className?: string };

const Picture = ({ item, contain }: { item: LightboxItem; contain?: boolean }) =>
  item.content ? (
    <span role="img" aria-label={item.alt} className="block size-full [&>*]:size-full">
      {item.content}
    </span>
  ) : (
    <img src={item.src} alt={item.alt} className={cn("size-full", contain ? "object-contain" : "object-cover")} />
  );

/** A thumbnail grid that opens full screen. Arrow keys move between pictures. */
export function Lightbox({ items, columns = 3, className }: LightboxProps) {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const item = items[at];
  const go = (by: number) => setAt((at + by + items.length) % items.length);
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") go(1);
    if (event.key === "ArrowLeft") go(-1);
  };
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <ul data-slot="lightbox" className={cn("grid w-full grid-cols-2 gap-1.5", columns === 3 && "sm:grid-cols-3", columns === 4 && "sm:grid-cols-4", className)}>
        {items.map((entry, i) => (
          <li key={entry.id}>
            <Dialog.Trigger
              aria-label={`Open ${entry.alt}`}
              onClick={() => setAt(i)}
              className="group/thumb block aspect-square w-full cursor-zoom-in overflow-hidden rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="block size-full transition-transform duration-500 ease-out group-hover/thumb:scale-105">
                <Picture item={entry} />
              </span>
            </Dialog.Trigger>
          </li>
        ))}
      </ul>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/85 transition-opacity duration-250 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup onKeyDown={onKeyDown} aria-label="Pictures" className="dark fixed inset-0 z-50 flex flex-col text-white transition-[opacity,scale] duration-250 ease-out outline-none data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0">
          <div className="flex items-center justify-between p-3 text-[13px]">
            <span className="ps-2 tabular-nums" role="status">{at + 1} of {items.length}</span>
            <Dialog.Close aria-label="Close" render={<Button variant="ghost" size="icon" className="text-white" />}>
              <XIcon />
            </Dialog.Close>
          </div>
          <div className="flex min-h-0 flex-1 items-center gap-2 px-3">
            <Button variant="ghost" size="icon-lg" shape="pill" aria-label="Previous picture" className="text-white" onClick={() => go(-1)}>
              <ChevronLeftIcon className="rtl:-scale-x-100" />
            </Button>
            <div key={item?.id} className="mx-auto h-full max-h-[70vh] max-w-4xl min-w-0 flex-1 overflow-hidden rounded-2xl transition-opacity duration-300 starting:opacity-0">{item ? <Picture item={item} contain /> : null}</div>
            <Button variant="ghost" size="icon-lg" shape="pill" aria-label="Next picture" className="text-white" onClick={() => go(1)}>
              <ChevronRightIcon className="rtl:-scale-x-100" />
            </Button>
          </div>
          <p className="min-h-14 p-4 text-center text-sm text-balance">{item?.caption}</p>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
