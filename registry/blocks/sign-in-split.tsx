"use client";
import { SignIn } from "@/components/blocks/sign-in";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type SignInSplitProps = Omit<ComponentProps<"section">, "quote" | "credit" | "formProps"> & {
  quote?: string;
  credit?: string;
  formProps?: ComponentProps<typeof SignIn>;
};
export function SignInSplit({
  quote = "“The last proof, the final cover, the press notes. Everything is right where we left it.”",
  credit = "Lea Ford · Bindery Studio",
  formProps = {},
  className,
  ...rest
}: SignInSplitProps) {
  return (
    <section
      data-slot="sign-in-split"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 grid min-h-svh max-w-7xl gap-6 py-4 sm:py-6 md:grid-cols-2",
        className,
      )}
      {...rest}
    >
      <div className="grid content-center">
        <SignIn {...formProps} />
      </div>
      <aside className="grid content-center gap-8 overflow-hidden rounded-3xl bg-tray p-7 lg:p-16">
        <svg
          aria-hidden
          viewBox="0 0 400 320"
          className="w-full text-foreground"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          <circle cx="280" cy="94" r="49" fill="currentColor" />
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d={`M0 ${125 + i * 5} Q82 ${30 + i * 9} 184 ${154 + i * 5} T400 ${136 + i * 6}`} />
          ))}
        </svg>
        <blockquote className="max-w-md text-2xl font-medium tracking-tight">{quote}</blockquote>
        <p className="text-muted-foreground">{credit}</p>
      </aside>
    </section>
  );
}
