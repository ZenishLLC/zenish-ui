import { cva, type VariantProps } from "class-variance-authority";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const alert = cva("flex w-full items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm", {
  variants: {
    tone: {
      neutral: "border-border bg-card [--mark:var(--muted-foreground)]",
      info: "border-brand/20 bg-[color-mix(in_oklab,var(--mark)_6%,var(--card))] [--mark:var(--brand)]",
      success: "border-success/22 bg-[color-mix(in_oklab,var(--mark)_6%,var(--card))] [--mark:var(--success)]",
      warning: "border-warning/25 bg-[color-mix(in_oklab,var(--mark)_6%,var(--card))] [--mark:var(--warning)]",
      destructive: "border-destructive/22 bg-[color-mix(in_oklab,var(--mark)_6%,var(--card))] [--mark:var(--destructive)]",
    },
  },
  defaultVariants: { tone: "neutral" },
});

const icons = { neutral: InfoIcon, info: InfoIcon, success: CircleCheckIcon, warning: TriangleAlertIcon, destructive: CircleAlertIcon };

export type AlertProps = Omit<ComponentProps<"div">, "title"> &
  VariantProps<typeof alert> & {
    title: ReactNode;
    /** `null` hides the icon. */
    icon?: ReactNode;
    /** Buttons or a link after the text. */
    action?: ReactNode;
  };

export function Alert({ className, tone, title, icon, action, children, ...props }: AlertProps) {
  const Icon = icons[tone ?? "neutral"];
  return (
    <div data-slot="alert" role={tone === "destructive" ? "alert" : "status"} className={cn(alert({ tone }), className)} {...props}>
      {icon === null ? null : <span className="flex h-5 items-center text-(--mark) [&_svg]:size-4">{icon ?? <Icon />}</span>}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2">
        <div className="min-w-48 flex-1">
          <p className="font-medium">{title}</p>
          {children ? <div className="text-[13px] text-pretty text-foreground/75">{children}</div> : null}
        </div>
        {action}
      </div>
    </div>
  );
}
