import { LockIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type DeviceFrameProps = Omit<ComponentProps<"div">, "children"> & {
  children: ReactNode;
  device?: "browser" | "phone";
  /** Shown in the address bar. */
  address?: string;
};

/** Frames a screenshot or a live component. Generic hardware, not any one brand. */
export function DeviceFrame({ className, children, device = "browser", address = "app.example.com", ...props }: DeviceFrameProps) {
  if (device === "phone") {
    return (
      <div data-slot="device-frame" className={cn("relative aspect-[9/19] w-60 max-w-full rounded-[2.6rem] bg-[oklch(0.2_0.004_264)] p-[7px] shadow-xl ring-1 ring-black/20 dark:ring-white/15", className)} {...props}>
        <div className="relative size-full overflow-hidden rounded-[2.2rem] bg-background">
          <span aria-hidden className="absolute top-2 left-1/2 z-10 size-3 -translate-x-1/2 rounded-full bg-black ring-1 ring-white/10" />
          {children}
        </div>
      </div>
    );
  }
  return (
    <div data-slot="device-frame" className={cn("w-full overflow-hidden rounded-2xl border border-border bg-card shadow-lg", className)} {...props}>
      <div aria-hidden className="grid h-10 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-border bg-tray px-3.5">
        <span className="flex gap-1.5">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="size-2.5 rounded-full bg-foreground/15" />
          ))}
        </span>
        <span className="flex h-6 min-w-36 items-center justify-center gap-1.5 rounded-md bg-card px-3 text-xs text-muted-foreground shadow-xs">
          <LockIcon className="size-3" /> {address}
        </span>
      </div>
      <div className="bg-background">{children}</div>
    </div>
  );
}
