import type { Category } from "./types.ts";

export const marketing: Category = {
  slug: "marketing",
  title: "Marketing sections",
  description: "Page sections for launch, pricing and content sites.",
  items: [
    {"name": "hero-split", "title": "Hero split", "description": "An illustrated introduction with a single action.", "use": "launching a creative service."},
    {"name": "hero-centered", "title": "Hero centered", "description": "A type-led opening with a secondary link.", "use": "introducing a product with a tour."},
    {"name": "hero-product", "title": "Hero product", "description": "An interactive production queue beneath a launch message.", "use": "showing a workflow before sign-up."},
    {"name": "logo-cloud", "title": "Logo cloud", "description": "A responsive strip of typographic wordmarks.", "use": "crediting partners and sponsors."},
    {"name": "feature-grid", "title": "Feature grid", "description": "Six spotlight panels with compact illustrations.", "use": "explaining product capabilities."},
    {"name": "feature-bento", "title": "Feature bento", "description": "An asymmetric group of feature previews.", "use": "giving one capability more space."},
    {"name": "feature-tabs", "title": "Feature tabs", "description": "Tabbed workflow examples with a sample record.", "use": "walking through related tools."},
    {"name": "how-it-works", "title": "How it works", "description": "A numbered sequence with concrete examples.", "use": "outlining a short process."}
  ],
};
