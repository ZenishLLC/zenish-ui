import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type EmptyStateProps = Omit<ComponentProps<"div">, "title"> & {
  icon?: ReactNode;
  title: ReactNode;
  /** Says what will appear here and how to start. */
  description?: ReactNode;
  /** One main action, plus at most one quiet one. */
  action?: ReactNode;
};

export function EmptyState({ className, icon, title, description, action, ...props }: EmptyStateProps) {
  return (
    <div data-slot="empty-state" className={cn("flex w-full flex-col items-center px-6 py-10 text-center", className)} {...props}>
      {icon ? (
        <div className="relative mb-5 h-14 w-20" aria-hidden>
          <span className="absolute start-1 top-2 size-10 -rotate-10 rounded-xl border border-border bg-card shadow-xs" />
          <span className="absolute end-1 top-2 size-10 rotate-10 rounded-xl border border-border bg-card shadow-xs" />
          <span className="absolute start-1/2 top-0 grid size-12 -translate-x-1/2 place-items-center rounded-2xl border border-border bg-card text-muted-foreground shadow-md rtl:translate-x-1/2 [&_svg]:size-5">
            {icon}
          </span>
        </div>
      ) : null}
      <p className="text-sm font-medium text-balance">{title}</p>
      {description ? <p className="mt-1 max-w-72 text-[13px] text-pretty text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-4 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  );
}
