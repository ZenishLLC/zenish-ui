import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ListItemProps = Omit<ComponentProps<"div">, "title"> & {
  media?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Value, badge, switch or button at the end. */
  trailing?: ReactNode;
  /** Makes the row a link or button: `render={<a href="/billing" />}`. */
  render?: ReactElement;
};

/** One row for settings, people, files and results. */
export function ListItem({ className, media, title, description, trailing, render, ...props }: ListItemProps) {
  return useRender({
    render: render ?? <div />,
    props: {
      "data-slot": "list-item",
      className: cn(
        "flex w-full items-center gap-3.5 px-[var(--pad,1.25rem)] py-3.5 text-start text-sm",
        render && "cursor-default transition-colors outline-none hover:bg-foreground/[0.03] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        className,
      ),
      children: (
        <>
          {media ? <span className="flex shrink-0 text-muted-foreground [&>svg]:size-4.5">{media}</span> : null}
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{title}</span>
            {description ? <span className="block text-[13px] text-pretty text-muted-foreground">{description}</span> : null}
          </span>
          {trailing ? <span className="flex shrink-0 items-center gap-2 text-[13px] text-muted-foreground tabular-nums">{trailing}</span> : null}
        </>
      ),
      ...props,
    } as Record<string, unknown>,
  });
}

/** Rows on one surface with hairlines between them. */
export function List({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="list" className={cn("w-full overflow-hidden rounded-2xl border border-border bg-card shadow-xs [&>*:not(:first-child)]:border-t [&>*]:border-border", className)} {...props} />;
}
