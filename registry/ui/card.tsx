import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const card = cva("flex flex-col text-card-foreground", {
  variants: {
    variant: {
      /** Raised surface for one piece of content. */
      raised: "rounded-2xl border border-border bg-card shadow-sm",
      /** Recessed group that holds rows or smaller cards. */
      tray: "gap-1 rounded-2xl bg-tray p-1 ring-1 ring-border/60 ring-inset",
      /** Hairline only, for dense layouts. */
      outline: "rounded-2xl border border-border",
    },
  },
  defaultVariants: { variant: "raised" },
});

export function Card({ className, variant, ...props }: ComponentProps<"div"> & VariantProps<typeof card>) {
  return <div data-slot="card" className={cn(card({ variant }), className)} {...props} />;
}

/** Title and description on the left, `CardAction` on the right. */
export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-0.5 px-4 pt-3.5 pb-3 [&>*]:col-start-1 [&>[data-slot=card-action]]:col-start-2 [&>[data-slot=card-action]]:row-span-2 [&>[data-slot=card-action]]:row-start-1",
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: ComponentProps<"h3">) {
  return <h3 data-slot="card-title" className={cn("text-sm font-medium text-balance", className)} {...props} />;
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p data-slot="card-description" className={cn("text-[13px] text-pretty text-muted-foreground", className)} {...props} />
  );
}

export function CardAction({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-action" className={cn("flex items-center gap-1.5", className)} {...props} />;
}

export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("px-4 pb-4 first:pt-4", className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("mt-auto flex items-center gap-2 border-t border-border px-4 py-3 text-[13px] text-muted-foreground", className)}
      {...props}
    />
  );
}

/** A raised inset for use inside `<Card variant="tray">`. Corners stay concentric. */
export function CardInset({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-inset"
      className={cn("rounded-[calc(var(--radius-2xl)-4px)] border border-border bg-card p-3.5 shadow-xs", className)}
      {...props}
    />
  );
}
