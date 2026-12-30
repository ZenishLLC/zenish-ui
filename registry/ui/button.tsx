"use client";

import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactElement } from "react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 cursor-default items-center justify-center font-medium whitespace-nowrap select-none",
    "transition-[background-color,border-color,color,box-shadow,scale,opacity] duration-150 ease-out",
    "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "active:scale-[0.98] data-disabled:pointer-events-none data-disabled:opacity-45",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground shadow-[inset_0_1px_0_var(--edge),var(--shadow-sm)] hover:bg-primary/88",
        brand:
          "bg-brand text-brand-foreground shadow-[inset_0_1px_0_var(--edge),var(--shadow-sm)] hover:bg-brand/90",
        outline:
          "border border-input bg-card text-foreground shadow-xs hover:bg-[color-mix(in_oklab,var(--card),var(--foreground)_4%)] data-popup-open:bg-[color-mix(in_oklab,var(--card),var(--foreground)_4%)]",
        secondary:
          "bg-foreground/[0.07] text-foreground hover:bg-foreground/[0.11]",
        ghost: "text-foreground hover:bg-accent data-popup-open:bg-accent",
        destructive:
          "bg-destructive text-destructive-foreground shadow-[inset_0_1px_0_var(--edge),var(--shadow-sm)] hover:bg-destructive/90",
        "destructive-soft": "bg-destructive/10 text-destructive hover:bg-destructive/16",
        link: "h-auto rounded-xs px-0 text-brand underline-offset-4 hover:underline active:scale-100",
      },
      size: {
        xs: "h-6 gap-1 rounded-sm px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1.5 rounded-md px-2.5 text-[13px] [&_svg:not([class*='size-'])]:size-3.5",
        md: "h-8 gap-1.5 rounded-lg px-3 text-sm [&_svg:not([class*='size-'])]:size-4",
        lg: "h-10 gap-2 rounded-xl px-4 text-sm [&_svg:not([class*='size-'])]:size-4",
        "icon-xs": "size-6 rounded-sm [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-7 rounded-md [&_svg:not([class*='size-'])]:size-3.5",
        icon: "size-8 rounded-lg [&_svg:not([class*='size-'])]:size-4",
        "icon-lg": "size-10 rounded-xl [&_svg:not([class*='size-'])]:size-[18px]",
      },
      shape: { default: "", pill: "rounded-full" },
    },
    defaultVariants: { variant: "primary", size: "md", shape: "default" },
  },
);

export type ButtonProps = ComponentProps<typeof ButtonPrimitive> &
  VariantProps<typeof buttonVariants> & {
    /** Shows a spinner over the label. Width is kept and the button stays focusable. */
    loading?: boolean;
  };

export function Button({ className, variant, size, shape, loading = false, disabled, children, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      focusableWhenDisabled={loading}
      className={cn(buttonVariants({ variant, size, shape }), loading && "data-disabled:opacity-100", className)}
      {...props}
    >
      {loading ? (
        <>
          <span className="absolute inset-0 grid place-items-center">
            <Spinner className="size-4" />
          </span>
          <span className="inline-flex items-center gap-[inherit] opacity-0">{children}</span>
        </>
      ) : (
        children
      )}
    </ButtonPrimitive>
  );
}

export type ButtonLinkProps = ComponentProps<"a"> &
  VariantProps<typeof buttonVariants> & {
    /** Router link: `render={<Link href="/pricing" />}`. */
    render?: ReactElement;
  };

/** A link that looks like a button. Use it for anything that goes to another page. */
export function ButtonLink({ className, variant, size, shape, render, ...props }: ButtonLinkProps) {
  return useRender({
    render: render ?? <a />,
    props: { "data-slot": "button-link", className: cn(buttonVariants({ variant, size, shape }), className), ...props } as Record<string, unknown>,
  });
}
