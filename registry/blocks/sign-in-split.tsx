"use client";

import type { ComponentProps } from "react";
import { SignIn } from "@/components/blocks/sign-in";
import { cn } from "@/lib/utils";

export type SignInSplitProps = ComponentProps<"section"> & {
  quote?: string;
  credit?: string;
  /** Short figures under the quote. Only show numbers you can stand behind. */
  stats?: { value: string; label: string }[];
  formProps?: ComponentProps<typeof SignIn>;
};

const defaultStats = [
  { value: "14", label: "Terminals" },
  { value: "38", label: "Ports" },
  { value: "4.2M", label: "Containers a year" },
];

export function SignInSplit({
  quote = "The morning shift opens one screen and knows which ships are in, which are late and who is waiting.",
  credit = "Owen Park, operations director at Harborline Freight",
  stats = defaultStats,
  formProps,
  className,
  ...rest
}: SignInSplitProps) {
  return (
    <section data-slot="sign-in-split" className={cn("grid min-h-dvh w-full text-sm [overflow-wrap:anywhere] lg:grid-cols-2", className)} {...rest}>
      <div className="grid place-items-center px-5 py-12 sm:px-10">
        <SignIn embedded brand="Harborline" heading="Welcome back" {...formProps} />
      </div>
      <aside className="flex flex-col justify-between gap-12 bg-tray px-5 py-10 sm:px-10 lg:m-3 lg:rounded-3xl lg:p-14">
        <figure>
          <blockquote className="max-w-[24ch] text-2xl/8 font-medium tracking-tight text-pretty lg:text-[2.125rem]/11 lg:tracking-[-0.025em]">{quote}</blockquote>
          {credit ? <figcaption className="mt-5 text-muted-foreground">{credit}</figcaption> : null}
        </figure>
        {stats.length ? (
          <dl className="grid auto-cols-fr grid-flow-col gap-5 border-t border-border pt-6">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse justify-end gap-0.5">
                <dt className="text-[13px] text-muted-foreground">{stat.label}</dt>
                <dd className="text-2xl/8 font-medium tracking-tight tabular-nums">{stat.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </aside>
    </section>
  );
}
