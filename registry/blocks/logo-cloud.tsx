"use client";
import { cn } from "@/lib/utils";
import { ApertureIcon, HexagonIcon, LayersIcon } from "lucide-react";
import { type ComponentProps } from "react";

export type LogoCloudProps = Omit<ComponentProps<"section">, "heading" | "names"> & {
  heading?: string;
  names?: string[];
};
export function LogoCloud({
  heading = "Printed in partnership with",
  names = ["Inkline", "Bell & Reed", "Flatland", "East Pier", "Oakfold"],
  className,
  ...rest
}: LogoCloudProps) {
  return (
    <section
      data-slot="logo-cloud"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-6xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-center text-muted-foreground">{heading}</h2>
      <ul className="mt-9 flex flex-wrap items-center justify-center gap-x-14 gap-y-8">
        {names.map((n, i) => (
          <li
            key={n}
            className={cn(
              "flex items-center gap-2 text-2xl font-semibold tracking-tighter",
              i % 2 && "font-serif italic",
            )}
          >
            {i % 3 === 0 ? <LayersIcon /> : i % 3 === 1 ? <ApertureIcon /> : <HexagonIcon />}
            {n}
          </li>
        ))}
      </ul>
    </section>
  );
}
