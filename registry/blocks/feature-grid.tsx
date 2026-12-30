import { BellRingIcon, FileCheckIcon, HistoryIcon, KeyRoundIcon, LanguagesIcon, SearchIcon, ShareIcon, WifiOffIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type FeatureGridProps = Omit<ComponentProps<"section">, "title"> & {
  title?: string;
  description?: string;
  features?: { icon: ReactNode; title: string; text: string }[];
};

const defaultFeatures = [
  { icon: <SearchIcon />, title: "Search inside scans", text: "Find a word in a photo of a page." },
  { icon: <WifiOffIcon />, title: "Works offline", text: "Read and edit on a plane. It syncs when you land." },
  { icon: <HistoryIcon />, title: "Every version kept", text: "Go back to any day, or to one paragraph." },
  { icon: <ShareIcon />, title: "Links that expire", text: "Share for an hour, a week or until Friday." },
  { icon: <FileCheckIcon />, title: "Signatures built in", text: "Send, sign and file without another tool." },
  { icon: <LanguagesIcon />, title: "31 languages", text: "Translate a document and keep its layout." },
  { icon: <BellRingIcon />, title: "Quiet reminders", text: "A nudge before a contract renews, not after." },
  { icon: <KeyRoundIcon />, title: "Keys you hold", text: "Files are encrypted before they leave your device." },
];

/** Hairlines instead of boxes, so eight ideas read as one list. */
export function FeatureGrid({ title = "The small things, done properly", description = "Folio handles the parts of paperwork that nobody wants to think about.", features = defaultFeatures, className, ...props }: FeatureGridProps) {
  return (
    <section data-slot="feature-grid" className={cn("mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28", className)} {...props}>
      <div className="mb-14 max-w-xl">
        <h2 className="text-4xl/[1.08] font-medium tracking-[-0.03em] text-balance">{title}</h2>
        <p className="mt-4 text-base/7 text-pretty text-muted-foreground">{description}</p>
      </div>
      <ul className="grid border-t border-border sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <li key={feature.title} className="group/feature border-b border-border py-7 sm:px-6 sm:odd:border-e lg:border-e lg:nth-[4n]:border-e-0 lg:nth-[4n+1]:ps-0 lg:nth-[4n]:pe-0 max-lg:sm:odd:ps-0 max-lg:sm:even:pe-0">
            <span aria-hidden className="flex text-muted-foreground transition-colors duration-300 group-hover/feature:text-brand [&_svg]:size-5.5 [&_svg]:stroke-[1.6]">
              {feature.icon}
            </span>
            <h3 className="mt-6 font-medium">{feature.title}</h3>
            <p className="mt-1 text-pretty text-muted-foreground">{feature.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
