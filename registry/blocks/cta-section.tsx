import { ArrowRightIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type CtaSectionProps = Omit<ComponentProps<"section">, "title"> & {
  title?: string;
  description?: string;
  action?: { label: string; href: string };
  secondary?: { label: string; href: string };
};

/** One dark panel with the last thing you want people to read. The line is a day's route, start to finish. */
export function CtaSection({ title = "Your first route is on us", description = "Bring tomorrow’s addresses. You will have a plan before the kettle boils.", action = { label: "Plan a route", href: "/start" }, secondary = { label: "Talk to a dispatcher", href: "/contact" }, className, ...props }: CtaSectionProps) {
  return (
    <section data-slot="cta-section" className={cn("mx-auto w-full max-w-7xl px-2 py-10 sm:px-6", className)} {...props}>
      <div className="relative isolate overflow-hidden rounded-3xl bg-[oklch(0.23_0.005_75)] px-6 py-12 text-white sm:px-14 sm:py-16 dark:ring-1 dark:ring-border">
        <svg viewBox="0 0 520 320" preserveAspectRatio="xMaxYMid slice" fill="none" className="absolute inset-y-0 end-0 -z-1 h-full w-[46%] max-md:hidden rtl:-scale-x-100" aria-hidden>
          <path d="M20 300V214h86v-68h112V76h96v86h92V58h94" stroke="white" strokeOpacity="0.28" strokeWidth="2" strokeLinejoin="round" />
          {[[20, 300], [106, 214], [218, 146], [314, 76], [406, 162]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="5" fill="oklch(0.23 0.005 75)" stroke="white" strokeOpacity="0.55" strokeWidth="2" />
          ))}
          <circle cx="500" cy="58" r="7" fill="white" />
        </svg>
        <h2 className="max-w-lg text-4xl/[1.05] font-medium tracking-[-0.035em] text-balance sm:text-6xl/[1]">{title}</h2>
        <p className="mt-5 max-w-sm text-base/7 text-pretty text-white/72">{description}</p>
        <div className="mt-10 flex flex-wrap gap-2.5">
          <ButtonLink size="lg" href={action.href} className="bg-white text-black hover:bg-white/90">
            {action.label} <ArrowRightIcon className="rtl:-scale-x-100" />
          </ButtonLink>
          <ButtonLink size="lg" variant="ghost" href={secondary.href} className="text-white hover:bg-white/10">
            {secondary.label}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
