import { ArrowUpRightIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type LinkCardProps = Omit<ComponentProps<"a">, "title" | "children" | "media"> & {
  title: string;
  description?: string;
  /** Site name or address. */
  site: string;
  icon?: ReactNode;
  /** Picture that fills its box. */
  media?: ReactNode;
  layout?: "row" | "stacked";
};

/** What a pasted link turns into: a picture, a title and where it goes. */
export function LinkCard({ className, title, description, site, icon, media, layout = "row", ...props }: LinkCardProps) {
  const row = layout === "row";
  return (
    <a
      data-slot="link-card"
      className={cn("group/link flex w-full overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-shadow duration-300 outline-none hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", row ? "flex-row-reverse" : "flex-col", className)}
      {...props}
    >
      {media ? <span aria-hidden className={cn("block shrink-0 overflow-hidden bg-tray [&>*]:size-full [&>*]:object-cover [&>*]:transition-transform [&>*]:duration-500 [&>*]:ease-out group-hover/link:[&>*]:scale-104", row ? "w-[34%] self-stretch" : "aspect-[1.9]")}>{media}</span> : null}
      <span className="flex min-w-0 flex-1 flex-col p-3.5">
        <span className="line-clamp-2 text-sm font-medium text-balance">{title}</span>
        {description ? <span className="mt-0.5 line-clamp-2 text-[13px] text-pretty text-muted-foreground">{description}</span> : null}
        <span className="mt-auto flex items-center gap-1.5 pt-3 text-xs text-muted-foreground [&_svg]:size-3.5">
          {icon}
          <span className="truncate">{site}</span>
          <ArrowUpRightIcon className="ms-auto shrink-0 transition-transform duration-200 ease-out group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
        </span>
      </span>
    </a>
  );
}
