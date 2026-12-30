"use client";

import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import { useState, type ReactElement, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type AlertDialogProps = {
  /** The element that opens the dialog. Leave out when you control `open`. */
  trigger?: ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  /** Names the action, such as "Delete project". */
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "default" | "destructive";
  /** Return a promise to hold the dialog open with a spinner until it settles. */
  onConfirm: () => void | Promise<unknown>;
  /** Extra content, such as a type-to-confirm field. */
  children?: ReactNode;
  confirmDisabled?: boolean;
  className?: string;
};

export function AlertDialog({
  trigger,
  open: controlled,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "default",
  onConfirm,
  children,
  confirmDisabled,
  className,
}: AlertDialogProps) {
  const [inner, setInner] = useState(false);
  const [busy, setBusy] = useState(false);
  const open = controlled ?? inner;
  const change = (next: boolean) => {
    if (busy) return;
    setInner(next);
    onOpenChange?.(next);
  };
  const confirm = async () => {
    const result = onConfirm();
    if (result instanceof Promise) {
      setBusy(true);
      try {
        await result;
      } catch {
        // Keep the dialog open so the person can retry. The caller reports the error.
        setBusy(false);
        return;
      }
      setBusy(false);
    }
    setInner(false);
    onOpenChange?.(false);
  };
  return (
    <AlertDialogPrimitive.Root open={open} onOpenChange={change}>
      {trigger ? <AlertDialogPrimitive.Trigger render={trigger} /> : null}
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 dark:bg-black/60" />
        <AlertDialogPrimitive.Viewport className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
          <AlertDialogPrimitive.Popup
            data-slot="alert-dialog"
            className={cn(
              "flex w-full max-w-sm flex-col rounded-3xl border border-border bg-popover p-5 text-popover-foreground shadow-xl outline-none",
              "transition-[opacity,scale] duration-250 ease-out data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-94 data-starting-style:opacity-0",
              className,
            )}
          >
            <AlertDialogPrimitive.Title className="text-base font-medium text-balance">{title}</AlertDialogPrimitive.Title>
            {description ? (
              <AlertDialogPrimitive.Description className="mt-1 text-sm text-pretty text-muted-foreground">{description}</AlertDialogPrimitive.Description>
            ) : null}
            {children ? <div className="mt-4">{children}</div> : null}
            <div className="mt-5 grid grid-cols-2 gap-2">
              <AlertDialogPrimitive.Close render={<Button variant="secondary" disabled={busy} />}>{cancelLabel}</AlertDialogPrimitive.Close>
              <Button variant={tone === "destructive" ? "destructive" : "primary"} loading={busy} disabled={confirmDisabled} onClick={confirm}>
                {confirmLabel}
              </Button>
            </div>
          </AlertDialogPrimitive.Popup>
        </AlertDialogPrimitive.Viewport>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  );
}
