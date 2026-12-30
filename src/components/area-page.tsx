import { areas, type AreaSlug } from "../lib/menu";
import { Gallery } from "./gallery";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export const areaText: Record<AreaSlug, { title: string; description: string }> = {
  components: { title: "Components", description: "Buttons, forms, navigation, overlays, tables and motion. Every preview is live, so try it before you install it." },
  agents: { title: "Agent interfaces", description: "Chat, tool calls, approvals, traces and controls for apps where an agent does the work." },
  charts: { title: "Charts", description: "Everyday charts and rare ones, drawn as SVG. They take their colors from your theme." },
  blocks: { title: "Blocks", description: "Dashboards, app screens and marketing sections. Start from a finished page and trim it to fit." },
};

export function AreaPage({ slug }: { slug: AreaSlug }) {
  const { title, description } = areaText[slug];
  return (
    <>
      <SiteHeader />
      <main id="content" className="mx-auto max-w-7xl px-4 sm:px-6">
        <h1 className="pt-10 text-3xl font-medium tracking-tight">{title}</h1>
        <p className="mt-2 mb-6 max-w-xl text-base text-pretty text-muted-foreground">{description}</p>
        <Gallery categories={areas.find((area) => area.slug === slug)!.categories} />
      </main>
      <SiteFooter />
    </>
  );
}
