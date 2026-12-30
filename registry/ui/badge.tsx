import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const badge = cva(
  "inline-flex w-fit shrink-0 items-center gap-1 font-medium whitespace-nowrap tabular-nums [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3",
  {
    variants: {
      tone: {
        neutral: "bg-foreground/[0.06] text-foreground/80 [--dot:var(--muted-foreground)]",
        outline: "border border-border bg-card text-foreground/85 [--dot:var(--muted-foreground)]",
        ink: "bg-primary text-primary-foreground [--dot:currentColor]",
        brand: "bg-brand/9 text-brand [--dot:var(--brand)]",
        success: "bg-success/9 text-success [--dot:color-mix(in_oklab,var(--success)_82%,var(--chart-2))]",
        warning: "bg-warning/11 text-warning [--dot:var(--warning)]",
        destructive: "bg-destructive/9 text-destructive [--dot:var(--destructive)]",
      },
      size: { sm: "h-[18px] rounded-[5px] px-1.5 text-[11px]", md: "h-[22px] rounded-sm px-2 text-xs" },
    },
    defaultVariants: { tone: "neutral", size: "md" },
  },
);

export type BadgeProps = ComponentProps<"span"> &
  VariantProps<typeof badge> & {
    /** Turns the badge into quiet status text after a colored dot. `pulse` marks something live. */
    dot?: boolean | "pulse";
  };

export function Badge({ className, tone, size, dot, children, ...props }: BadgeProps) {
  return (
    <span data-slot="badge" className={cn(badge({ tone, size }), dot && ["border-0 bg-transparent px-0", tone === "destructive" ? "text-destructive" : "text-foreground/80"], className)} {...props}>
      {dot ? (
        <span className="relative me-0.5 size-1.5 rounded-full bg-(--dot)" aria-hidden>
          {dot === "pulse" ? <span className="absolute inset-0 animate-ping rounded-full bg-(--dot) opacity-60" /> : null}
        </span>
      ) : null}
      {children}
    </span>
  );
}
