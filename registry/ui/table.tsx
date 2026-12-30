import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Scrolls sideways inside its own frame, so the page never does. */
export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div data-slot="table" className="w-full overflow-x-auto">
      <table className={cn("w-full border-collapse text-[13px]", className)} {...props} />
    </div>
  );
}

export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return <thead className={cn("[&_tr]:border-b [&_tr]:border-border", className)} {...props} />;
}

export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return (
    <tbody
      className={cn("[&_tr]:border-b [&_tr]:border-border/70 [&_tr]:transition-colors [&_tr:hover]:bg-foreground/[0.025] [&_tr:last-child]:border-0 [&_tr[data-selected]]:bg-brand/6", className)}
      {...props}
    />
  );
}

export function TableRow({ selected, ...props }: ComponentProps<"tr"> & { selected?: boolean }) {
  return <tr data-selected={selected || undefined} aria-selected={selected} {...props} />;
}

export function TableHead({ className, numeric, ...props }: ComponentProps<"th"> & { numeric?: boolean }) {
  return (
    <th scope="col" className={cn("h-9 px-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:ps-4 last:pe-4", numeric ? "text-end" : "text-start", className)} {...props} />
  );
}

/** `numeric` aligns digits so columns can be compared by eye. */
export function TableCell({ className, numeric, ...props }: ComponentProps<"td"> & { numeric?: boolean }) {
  return <td className={cn("h-11 px-3 whitespace-nowrap first:ps-4 last:pe-4", numeric && "text-end tabular-nums", className)} {...props} />;
}

export function TableCaption({ className, ...props }: ComponentProps<"caption">) {
  return <caption className={cn("caption-bottom px-4 pt-3 text-start text-xs text-muted-foreground", className)} {...props} />;
}
