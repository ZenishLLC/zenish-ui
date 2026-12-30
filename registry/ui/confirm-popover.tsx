"use client";

import { useState, type ReactElement, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";

export type ConfirmPopoverProps = {
  trigger: ReactElement;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "default" | "destructive";
  /** Return a promise to show progress. It stays open if the promise fails. */
  onConfirm: () => void | Promise<unknown>;
  side?: "top" | "right" | "bottom" | "left";
};

/** A quick check right where someone clicked, without covering the page. */
export function ConfirmPopover({ trigger, title, description, confirmLabel, cancelLabel = "Cancel", tone = "default", onConfirm, side = "top" }: ConfirmPopoverProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      setOpen(false);
    } catch {
      // Stay open so the person can retry. The caller reports the error.
    } finally {
      setBusy(false);
    }
  };
  return (
    <Popover open={open} onOpenChange={(next) => !busy && setOpen(next)}>
      <PopoverTrigger render={trigger} />
      <PopoverContent side={side} className="w-64" data-slot="confirm-popover">
        <PopoverTitle>{title}</PopoverTitle>
        {description ? <PopoverDescription>{description}</PopoverDescription> : null}
        <div className="mt-3.5 flex justify-end gap-1.5">
          <PopoverClose render={<Button size="sm" variant="ghost" disabled={busy} />}>{cancelLabel}</PopoverClose>
          <Button size="sm" variant={tone === "destructive" ? "destructive" : "primary"} loading={busy} onClick={confirm}>
            {confirmLabel}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
