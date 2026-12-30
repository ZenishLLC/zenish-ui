import type { MetadataRoute } from "next";
import { allItems, guides } from "@/site/lib/catalog";
import { areas, guideHref, itemHref } from "@/site/lib/menu";
import { siteUrl } from "@/site/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", ...areas.map((area) => `/${area.slug}/`), ...guides.map((guide) => guideHref(guide.slug)), ...allItems.map((item) => itemHref(item.name))];
  return paths.map((path) => ({ url: `${siteUrl}${path}` }));
}
