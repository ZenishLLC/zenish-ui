import type { ComponentProps, ReactNode } from "react";
import { Marquee } from "@/components/ui/marquee";
import { cn } from "@/lib/utils";

export type LogoCloudProps = Omit<ComponentProps<"section">, "title"> & {
  title?: string;
  /** Pass your customers' logos as `mark`, in one color. */
  logos?: { name: string; mark?: ReactNode; href?: string }[];
  layout?: "grid" | "marquee";
};

const draw = (d: string) => (
  <svg viewBox="0 0 24 24" className="size-6 fill-current" fillRule="evenodd" aria-hidden>
    <path d={d} />
  </svg>
);
const defaultLogos = [
  { name: "Fieldstone", mark: draw("M3 14 8 5h8l5 9-4 5H7zM9.500 8l-3 5.500L9 16h6l2.500-2.500-3-5.500z") },
  { name: "Kestrel", mark: draw("M2 6c7 0 12 3 14 9l6-2-5 7c-2-1-3-2-4-4-2-5-6-8-11-10z") },
  { name: "Ola Studio", mark: draw("M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8z") },
  { name: "Birchwood", mark: draw("M11 3h2v6l5-4 1 1.500-6 5V21h-2v-6l-6-4 1-1.500 5 3z") },
  { name: "Harbor", mark: draw("M3 15c3 0 3-2 6-2s3 2 6 2 3-2 6-2v3c-3 0-3 2-6 2s-3-2-6-2-3 2-6 2zM11 4l7 7H11z") },
  { name: "Northwind", mark: draw("M3 8h11a2 2 0 1 0-2-2h-2a4 4 0 1 1 4 4.500H3zm0 5h15a3 3 0 1 1-3 3h2a1 1 0 1 0 1-1H3z") },
  { name: "Quarry", mark: draw("M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM15 15h5v5h-5z") },
  { name: "Tidal", mark: draw("M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zm0 6c-2 2-3 4-3 5a3 3 0 0 0 3 3z") },
];

export function LogoCloud({ title = "Used by teams that ship on Fridays", logos = defaultLogos, layout = "grid", className, ...props }: LogoCloudProps) {
  const item = ({ name, mark, href }: (typeof logos)[number]) => {
    const body = (
      <span className="flex items-center justify-center gap-2.5 text-lg font-semibold tracking-tight whitespace-nowrap">
        {mark}
        {name}
      </span>
    );
    return href ? <a href={href} className="rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">{body}</a> : body;
  };
  return (
    <section data-slot="logo-cloud" className={cn("mx-auto w-full max-w-6xl px-4 py-14 sm:px-6", className)} {...props}>
      <h2 className="mb-8 text-center text-sm text-muted-foreground">{title}</h2>
      {layout === "marquee" ? (
        <Marquee gap="3.5rem" duration={40} className="text-muted-foreground">
          {logos.map((logo) => (
            <span key={logo.name}>{item(logo)}</span>
          ))}
        </Marquee>
      ) : (
        <ul className="grid grid-cols-2 overflow-hidden rounded-3xl border border-border md:grid-cols-4">
          {logos.map((logo) => (
            <li key={logo.name} className="-ms-px -mt-px grid h-28 place-items-center border-s border-t border-border text-muted-foreground transition-[color,background-color] duration-300 hover:bg-card hover:text-foreground">
              {item(logo)}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
