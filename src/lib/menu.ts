import rawGuides from "../generated/guide-menu.json";
import raw from "../generated/menu.json";

export type MenuCategory = { slug: string; title: string; items: { name: string; title: string }[] };
/** Names only, small enough for every page. */
export const menu = raw as MenuCategory[];

export const areas = [
  { slug: "components", title: "Components", categories: ["actions", "forms", "navigation", "overlays", "feedback", "data", "motion"] },
  { slug: "agents", title: "Agents", categories: ["agents"] },
  { slug: "charts", title: "Charts", categories: ["charts"] },
  { slug: "blocks", title: "Blocks", categories: ["dashboards", "blocks", "marketing"] },
] as const;
export type AreaSlug = (typeof areas)[number]["slug"];

export const areaOf = (category: string) => areas.find((area) => (area.categories as readonly string[]).includes(category))!;
export const categoryHref = (category: string) => {
  const area = areaOf(category);
  return area.categories.length > 1 ? `/${area.slug}/#${category}` : `/${area.slug}/`;
};
export const itemHref = (name: string) => `/components/${name}/`;
export const countIn = (slug: AreaSlug) => menu.filter((category) => areaOf(category.slug).slug === slug).reduce((sum, category) => sum + category.items.length, 0);

export type GuideLink = { slug: string; title: string; description: string; section: string };
export const guideMenu = rawGuides as GuideLink[];
export const guideHref = (slug: string) => (slug === "introduction" ? "/docs/" : `/docs/${slug}/`);
