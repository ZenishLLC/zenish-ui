import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ChangelogRelease = {
  /** Used for the link to this entry. */
  id: string;
  date: string;
  /** Machine-readable date, such as 2026-05-14. */
  dateTime?: string;
  version?: string;
  title: string;
  text: string;
  /** Smaller changes, one line each. */
  also?: string[];
  /** A screenshot or drawing of the main change. */
  media?: ReactNode;
};

export type ChangelogProps = Omit<ComponentProps<"section">, "title"> & {
  title?: string;
  releases?: ChangelogRelease[];
};

/** The same page printed twice, a few millimetres apart. */
function OverlayScene() {
  const page = (ink: string) => (
    <g fill={ink}>
      <text x="74" y="104" fontSize="54" fontWeight="600" letterSpacing="-2.5">Salt &amp; tide</text>
      {[0, 1, 2, 3, 4].map((row) => (
        <rect key={row} x="76" y={138 + row * 17} width={[250, 262, 238, 256, 148][row]} height="6" rx="3" opacity="0.55" />
      ))}
      <path d="M392 178c26-34 52-34 78 0s52 34 78 0v46H392z" opacity="0.7" />
      <circle cx="516" cy="92" r="22" opacity="0.7" />
    </g>
  );
  return (
    <svg viewBox="0 0 640 280" role="img" aria-label="Two versions of a page laid over each other, showing that the second one moved" className="block w-full bg-tray">
      <rect x="40" y="28" width="560" height="280" rx="4" fill="var(--card)" stroke="var(--border)" />
      <g className="[&>g]:mix-blend-multiply dark:[&>g]:mix-blend-screen">
        <g>{page("var(--chart-2)")}</g>
        <g transform="translate(5 4)">{page("var(--chart-4)")}</g>
      </g>
    </svg>
  );
}

const foldReleases: ChangelogRelease[] = [
  {
    id: "proof-overlays",
    date: "May 14, 2026",
    dateTime: "2026-05-14",
    version: "2.4",
    title: "Lay two proofs on top of each other",
    text: "Pick any two versions of a page and see what moved, down to a hair. Each version gets its own ink, so anything that changed shows up in color.",
    also: ["Comments stay attached when a page is replaced", "Large PDF files open about twice as fast"],
    media: <OverlayScene />,
  },
  {
    id: "paper-library",
    date: "April 21, 2026",
    dateTime: "2026-04-21",
    version: "2.3",
    title: "Your printer’s paper, saved in one list",
    text: "Import a stock list once and choose from it in every job. When a paper is discontinued, jobs that use it are marked.",
    also: ["Weights can be shown in gsm or pounds"],
  },
  {
    id: "job-exports",
    date: "March 18, 2026",
    dateTime: "2026-03-18",
    version: "2.2",
    title: "Download everything about a job",
    text: "One file with the final proofs, who approved them and every note along the way.",
  },
];

export function Changelog({ title = "What’s new in Fold", releases = foldReleases, className, ...props }: ChangelogProps) {
  return (
    <section data-slot="changelog" className={cn("mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28", className)} {...props}>
      <h2 className="text-3xl/[1.1] font-medium tracking-[-0.03em] text-balance sm:text-4xl/[1.08]">{title}</h2>
      <ol className="mt-12">
        {releases.map((release) => (
          <li key={release.id} id={release.id} className="grid scroll-mt-8 gap-x-16 gap-y-4 border-t border-border py-10 first:border-foreground md:grid-cols-[11rem_minmax(0,1fr)] md:py-12">
            <p className="flex gap-x-3 self-start text-sm text-muted-foreground md:sticky md:top-8 md:flex-col">
              <time dateTime={release.dateTime} className="text-foreground">{release.date}</time>
              {release.version ? <span className="tabular-nums">Version {release.version}</span> : null}
            </p>
            <div className="max-w-2xl">
              <h3 className="text-xl font-medium tracking-[-0.02em] text-balance sm:text-2xl">
                <a href={`#${release.id}`} className="decoration-1 underline-offset-4 outline-none hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                  {release.title}
                </a>
              </h3>
              <p className="mt-3 text-base/7 text-pretty text-muted-foreground">{release.text}</p>
              {release.media ? <div className="mt-7 overflow-hidden rounded-2xl border border-border">{release.media}</div> : null}
              {release.also?.length ? (
                <ul className="mt-6 grid gap-2 text-sm">
                  {release.also.map((line) => (
                    <li key={line} className="flex gap-3 before:mt-2.5 before:h-px before:w-3 before:shrink-0 before:bg-muted-foreground">{line}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
