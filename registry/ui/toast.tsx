"use client";

import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon, XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

type Tone = "default" | "success" | "warning" | "error" | "info" | "loading";

export type ToastOptions = {
  title: string;
  description?: string;
  tone?: Tone;
  /** One follow-up, such as Undo. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds before it leaves. 0 keeps it until dismissed. */
  duration?: number;
};

const manager = ToastPrimitive.createToastManager();

const toOptions = ({ title, description, tone = "default", action, duration }: ToastOptions) => ({
  title,
  description,
  type: tone,
  timeout: duration ?? (tone === "loading" ? 0 : 5000),
  priority: tone === "error" ? ("high" as const) : ("low" as const),
  actionProps: action ? { children: action.label, onClick: action.onClick } : undefined,
});

/** Call from anywhere. Needs one `<Toaster />` near the app root. Returns an id. */
export function toast(options: ToastOptions) {
  return manager.add(toOptions(options));
}
toast.dismiss = (id?: string) => manager.close(id);
toast.update = (id: string, options: ToastOptions) => manager.update(id, toOptions(options));
/** One toast that follows a promise from loading to its result. */
toast.promise = <Value,>(
  promise: Promise<Value>,
  text: { loading: string; success: string | ((value: Value) => string); error: string | ((error: unknown) => string) },
) =>
  manager.promise(promise, {
    loading: { title: text.loading, type: "loading" },
    success: (value: Value) => ({ title: typeof text.success === "function" ? text.success(value) : text.success, type: "success" }),
    error: (error: unknown) => ({ title: typeof text.error === "function" ? text.error(error) : text.error, type: "error" }),
  });

const icons: Record<Tone, ReactNode> = {
  default: null,
  success: <CircleCheckIcon className="text-success" />,
  warning: <TriangleAlertIcon className="text-warning" />,
  error: <CircleAlertIcon className="text-destructive" />,
  info: <InfoIcon className="text-brand" />,
  loading: <Spinner className="text-muted-foreground" />,
};

export function Toaster({ limit = 4 }: { limit?: number }) {
  return (
    <ToastPrimitive.Provider toastManager={manager} limit={limit}>
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport className="fixed inset-x-4 bottom-4 z-70 sm:start-auto sm:end-5 sm:bottom-5 sm:w-88">
          <Stack />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  );
}

function Stack() {
  const { toasts } = ToastPrimitive.useToastManager();
  return toasts.map((item) => (
    <ToastPrimitive.Root
      key={item.id}
      toast={item}
      swipeDirection={["right", "down"]}
      data-slot="toast"
      className={cn(
        "[--behind:calc(var(--toast-index)*10px)] [--rest:calc(var(--toast-offset-y)*-1-var(--toast-index)*10px)] [--shrink:calc(1-var(--toast-index)*0.05)]",
        "absolute inset-x-0 bottom-0 z-[calc(100-var(--toast-index))] h-(--toast-frontmost-height,var(--toast-height)) origin-bottom rounded-2xl border border-border bg-popover text-popover-foreground shadow-lg outline-none select-none",
        "[transform:translate(var(--toast-swipe-movement-x),calc(var(--toast-swipe-movement-y)-var(--behind)))_scale(var(--shrink))] transition-[transform,opacity,height] duration-400 ease-out",
        "after:absolute after:inset-x-0 after:top-full after:h-3 focus-visible:outline-2 focus-visible:outline-ring",
        "data-expanded:h-(--toast-height) data-expanded:[transform:translate(var(--toast-swipe-movement-x),calc(var(--rest)+var(--toast-swipe-movement-y)))]",
        "data-limited:opacity-0 data-starting-style:[transform:translateY(130%)] data-starting-style:opacity-0",
        "data-ending-style:opacity-0 data-ending-style:duration-250 [&[data-ending-style]:not([data-swipe-direction])]:[transform:translateY(60%)_scale(0.96)]",
        "data-ending-style:data-[swipe-direction=right]:[transform:translate(calc(var(--toast-swipe-movement-x)+110%),var(--rest))] data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+130%))]",
      )}
    >
      <ToastPrimitive.Content className={cn("flex h-full gap-2.5 overflow-hidden px-3.5 py-3 text-sm transition-opacity duration-200 data-behind:opacity-0 data-expanded:opacity-100", item.description ? "items-start" : "items-center")}>
        {icons[(item.type as Tone | undefined) ?? "default"] ? (
          <span className={cn("flex shrink-0 [&_svg]:size-4", item.description && "mt-0.5")}>{icons[(item.type as Tone | undefined) ?? "default"]}</span>
        ) : null}
        <div className="min-w-0 flex-1">
          <ToastPrimitive.Title className="font-medium" />
          <ToastPrimitive.Description className="text-[13px] text-pretty text-muted-foreground" />
        </div>
        {item.actionProps ? <ToastPrimitive.Action render={<Button size="xs" variant="secondary" />} /> : null}
        <ToastPrimitive.Close aria-label="Dismiss" render={<Button size="icon-xs" variant="ghost" className="-me-1 text-muted-foreground" />}>
          <XIcon />
        </ToastPrimitive.Close>
      </ToastPrimitive.Content>
    </ToastPrimitive.Root>
  ));
}
