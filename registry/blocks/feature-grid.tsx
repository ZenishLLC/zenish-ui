"use client";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { cn } from "@/lib/utils";
import { BookIcon, CalendarIcon, CheckIcon, FolderIcon, LayersIcon, LockIcon } from "lucide-react";
import { type ComponentProps } from "react";

export type FeatureGridProps = Omit<ComponentProps<"section">, "heading" | "features"> & {
  heading?: string;
  features?: [string, string][];
};
export function FeatureGrid({
  heading = "Everything between layout and delivery",
  features = [
    ["Job jackets", "Gather artwork, paper specs and delivery notes in one brief."],
    ["Proof history", "Compare each revision with the last file you sent."],
    ["Press calendar", "Reserve a slot before you promise a delivery date."],
    ["Private links", "Share a proof without sharing your whole archive."],
    ["Sign-offs", "Keep a dated record of who approved each page."],
    ["Print archive", "Reorder a past edition with the original settings."],
  ],
  className,
  ...rest
}: FeatureGridProps) {
  const icons = [FolderIcon, LayersIcon, CalendarIcon, LockIcon, CheckIcon, BookIcon];
  return (
    <section
      data-slot="feature-grid"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-6xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(([title, copy], i) => {
          const SymbolIcon = icons[i % icons.length] ?? FolderIcon;
          return (
            <SpotlightCard key={title}>
              <div className="p-6">
                <SymbolIcon className="mb-10 size-6" />
                <h3 className="text-lg font-medium">{title}</h3>
                <p className="mt-2 leading-6 text-muted-foreground">{copy}</p>
              </div>
            </SpotlightCard>
          );
        })}
      </div>
    </section>
  );
}
