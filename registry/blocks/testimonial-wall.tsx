"use client";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { ListItem } from "@/components/ui/list-item";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type TestimonialWallProps = Omit<ComponentProps<"section">, "heading" | "quotes"> & {
  heading?: string;
  quotes?: [string, string, string][];
};
export function TestimonialWall({
  heading = "Notes from the print room",
  quotes = [
    ["Mio Reed", "East Pier", "We caught a missing credit on the back cover before the plates were made."],
    ["Lea Ford", "Bindery Studio", "I can hand a job to the night shift without writing another email."],
    ["Sana Bell", "Atlas Editions", "The reprint took one morning. Even the paper weight was there."],
    ["Theo Moss", "Hill Press", "My clients approve the exact file I’m sending to press."],
    ["Nia Cole", "West Pier Books", "We plan our whole autumn list on the press calendar."],
    ["Ellis Lane", "Dove Paper", "The job jacket travels with the book, right through binding."],
  ],
  className,
  ...rest
}: TestimonialWallProps) {
  return (
    <section
      data-slot="testimonial-wall"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-6xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {quotes.map(([name, company, quote]) => (
          <Card key={name} className="flex flex-col justify-between gap-7 p-6">
            <blockquote className="text-base leading-7">“{quote}”</blockquote>
            <ListItem className="p-0" media={<Avatar name={name} />} title={name} description={company} />
          </Card>
        ))}
      </div>
    </section>
  );
}
