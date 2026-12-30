"use client";

import { Dialog } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { instant, motionPresets } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type ExpandableCardProps = {
  title: string;
  description?: string;
  /** Picture shared by both states. */
  media: ReactNode;
  /** Shown once open. */
  children: ReactNode;
  className?: string;
};

/** A card that grows into a dialog, so people keep track of where it came from. */
export function ExpandableCard({ title, description, media, children, className }: ExpandableCardProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const transition = reduce ? instant : motionPresets.settle;
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        render={
          <motion.button layoutId={`${id}card`} transition={transition} style={{ borderRadius: 18 }} className={cn("flex w-full cursor-default items-center gap-3 border border-border bg-card p-2 pe-4 text-start shadow-sm outline-none hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", open && "invisible", className)} />
        }
      >
        <motion.span layoutId={`${id}media`} transition={transition} style={{ borderRadius: 12 }} className="block size-14 shrink-0 overflow-hidden [&>*]:size-full [&>*]:object-cover">
          {media}
        </motion.span>
        <span className="min-w-0">
          <motion.span layoutId={`${id}title`} transition={transition} className="block w-fit font-medium">
            {title}
          </motion.span>
          {description ? <span className="block truncate text-[13px] text-muted-foreground">{description}</span> : null}
        </span>
      </Dialog.Trigger>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal keepMounted>
            <Dialog.Backdrop render={<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={reduce ? instant : motionPresets.fade} />} className="fixed inset-0 z-50 bg-black/35 dark:bg-black/60" />
            <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
              <Dialog.Popup
                aria-label={title}
                render={<motion.div layoutId={`${id}card`} transition={transition} style={{ borderRadius: 26 }} />}
                className="pointer-events-auto relative w-full max-w-sm overflow-hidden border border-border bg-popover text-popover-foreground shadow-xl outline-none"
              >
                <motion.div layoutId={`${id}media`} transition={transition} style={{ borderRadius: 0 }} className="h-48 overflow-hidden [&>*]:size-full [&>*]:object-cover">
                  {media}
                </motion.div>
                <div className="p-5">
                  <motion.p layoutId={`${id}title`} transition={transition} className="w-fit text-base font-medium">
                    {title}
                  </motion.p>
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: reduce ? 0 : 0.12 } }} exit={{ opacity: 0 }} transition={reduce ? instant : motionPresets.fade} className="mt-1 text-sm text-pretty text-muted-foreground">
                    {children}
                  </motion.div>
                </div>
                <Dialog.Close aria-label="Close" render={<Button size="icon-sm" variant="outline" shape="pill" className="absolute end-3 top-3" />}>
                  <XIcon />
                </Dialog.Close>
              </Dialog.Popup>
            </div>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
