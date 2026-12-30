import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type TeamPerson = {
  name: string;
  role: string;
  /** What to ask this person about. */
  note?: string;
  /** Portrait, cropped to a square. */
  src?: string;
};

export type TeamSectionProps = Omit<ComponentProps<"section">, "title"> & {
  title?: string;
  description?: string;
  people?: TeamPerson[];
  /** A line or link under the description, such as open roles. */
  footer?: ReactNode;
};

const bindery: TeamPerson[] = [
  { name: "Lea Ford", role: "Print director", note: "Paper, color and press dates" },
  { name: "Sana Bell", role: "Bookbinder", note: "Sewn, glued and stapled spines" },
  { name: "Mio Reed", role: "Press operator", note: "Short runs and spot inks" },
  { name: "Ellis Lane", role: "Studio coordinator", note: "Quotes, visits and delivery" },
];

export function TeamSection({
  title = "Four people, two presses",
  description = "We print, fold and stitch short runs for artists and small publishers. Whoever answers the phone will also be working on your book.",
  people = bindery,
  footer,
  className,
  ...props
}: TeamSectionProps) {
  return (
    <section
      data-slot="team-section"
      className={cn("mx-auto grid w-full max-w-6xl gap-x-16 gap-y-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]", className)}
      {...props}
    >
      <div>
        <h2 className="text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{title}</h2>
        <p className="mt-4 max-w-sm text-base/7 text-pretty text-muted-foreground">{description}</p>
        {footer ? <div className="mt-6 text-sm">{footer}</div> : null}
      </div>
      <ul className="border-t border-foreground">
        {people.map((person) => (
          <li key={person.name} className="flex items-center gap-5 border-b border-border py-5 sm:py-6">
            {person.src ? <img src={person.src} alt="" className="size-16 shrink-0 rounded-xl object-cover" /> : null}
            <div className="grid min-w-0 flex-1 gap-x-8 gap-y-1 sm:grid-cols-2 sm:items-baseline">
              <h3 className="text-xl font-medium tracking-[-0.02em] sm:text-2xl">{person.name}</h3>
              <div className="text-sm">
                <p>{person.role}</p>
                {person.note ? <p className="mt-0.5 text-muted-foreground">{person.note}</p> : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
