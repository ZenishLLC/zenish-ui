"use client";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type TeamSectionProps = Omit<ComponentProps<"section">, "heading" | "description" | "people"> & {
  heading?: string;
  description?: string;
  people?: [string, string][];
};
export function TeamSection({
  heading = "Meet the bindery",
  description = "We’re a four-person shop on East Pier. We print, fold and stitch short runs for artists and independent publishers.",
  people = [
    ["Lea Ford", "Print director"],
    ["Sana Bell", "Bookbinder"],
    ["Mio Reed", "Press operator"],
    ["Ellis Lane", "Studio coordinator"],
  ],
  className,
  ...rest
}: TeamSectionProps) {
  return (
    <section
      data-slot="team-section"
      className={cn(
        "mx-auto w-full max-w-6xl px-4 py-20 [overflow-wrap:anywhere] sm:px-6 sm:py-28 grid gap-12 md:grid-cols-2",
        className,
      )}
      {...rest}
    >
      <div>
        <h2 className="text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{heading}</h2>
        <p className="mt-3 max-w-lg text-pretty leading-6 text-muted-foreground">{description}</p>
      </div>
      <div className="grid grid-cols-2 gap-8">
        {people.map(([name, role]) => (
          <div key={name}>
            <Avatar name={name} size="lg" />
            <h3 className="mt-4 font-medium">{name}</h3>
            <p className="mt-1 text-muted-foreground">{role}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
