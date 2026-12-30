import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** `--pad` is the side margin of everything inside. Rows you add yourself can use it too: `px-(--pad)`. */
const card = cva("flex flex-col text-card-foreground", {
  variants: {
    variant: {
      /** Raised surface for one piece of content. */
      raised: "rounded-2xl border border-border bg-card shadow-xs",
      /** Recessed group that holds rows or smaller cards. */
      tray: "gap-1 rounded-2xl bg-tray p-1 ring-1 ring-border/60 ring-inset",
      /** Hairline only, for dense layouts. */
      outline: "rounded-2xl border border-border",
    },
    size: { md: "[--pad:1.25rem]", sm: "[--pad:1rem]" },
  },
  defaultVariants: { variant: "raised", size: "md" },
});

export function Card({ className, variant, size, ...props }: ComponentProps<"div"> & VariantProps<typeof card>) {
  return <div data-slot="card" className={cn(card({ variant, size }), className)} {...props} />;
}

/** Title and description on the left, `CardAction` on the right. */
export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-0.5 px-[var(--pad,1.25rem)] pt-[calc(var(--pad,1.25rem)-2px)] pb-3.5 [&>*]:col-start-1 [&>[data-slot=card-action]]:col-start-2 [&>[data-slot=card-action]]:row-span-2 [&>[data-slot=card-action]]:row-start-1",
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
  return <div data-slot="card-content" className={cn("px-[var(--pad,1.25rem)] pb-[var(--pad,1.25rem)] first:pt-[var(--pad,1.25rem)]", className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("mt-auto flex items-center gap-2 border-t border-border px-[var(--pad,1.25rem)] py-3 text-[13px] text-muted-foreground", className)}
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
