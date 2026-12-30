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
    {"name": "how-it-works", "title": "How it works", "description": "A numbered sequence with concrete examples.", "use": "outlining a short process."},
    {"name": "pricing-table", "title": "Pricing table", "description": "Plans with switchable monthly and annual totals.", "use": "selecting a subscription tier."},
    {"name": "pricing-calculator", "title": "Pricing calculator", "description": "A seat estimate with annual and monthly billing.", "use": "quoting a per-editor subscription."},
    {"name": "plan-comparison", "title": "Plan comparison", "description": "A compact feature matrix with labeled rows and columns.", "use": "comparing three subscription levels."},
    {"name": "faq-section", "title": "FAQ section", "description": "An expandable list of customer questions.", "use": "answering purchase and delivery questions."},
    {"name": "stats-band", "title": "Stats band", "description": "A ruled strip of publication figures.", "use": "reporting a season’s output."},
    {"name": "testimonial-wall", "title": "Testimonial wall", "description": "A responsive collection of attributed quotes.", "use": "sharing customer stories."},
    {"name": "testimonial-spotlight", "title": "Testimonial spotlight", "description": "A large pull quote paired with a print illustration.", "use": "highlighting one customer’s experience."},
    {"name": "cta-section", "title": "CTA section", "description": "A compact call to action with supporting text.", "use": "closing a product or campaign page."},
    {"name": "site-header", "title": "Site header", "description": "A compact navigation bar with a mobile menu.", "use": "linking primary pages and a sign-in route."},
    {"name": "site-footer", "title": "Site footer", "description": "Grouped site links and a company signature.", "use": "closing a site with product and policy links."},
    {"name": "announcement-bar", "title": "Announcement bar", "description": "A dismissible notice with a destination link.", "use": "announcing events and releases."},
    {"name": "cookie-consent", "title": "Cookie consent", "description": "Consent choices with optional analytics.", "use": "collecting a visitor’s cookie preference."},
    {"name": "not-found", "title": "Not found", "description": "An illustrated missing-page message with a return path.", "use": "recovering from outdated links."},
    {"name": "newsletter-signup", "title": "Newsletter signup", "description": "The Friday proof with inline validation and a confirmation.", "use": "get one practical print tip and a look inside a working bindery each Friday."},
    {"name": "contact-section", "title": "Contact section", "description": "Talk to a printer with inline validation and a confirmation.", "use": "share a trim size, a rough page count and when you need the books."},
    {"name": "waitlist", "title": "Waitlist", "description": "Reserve early access with inline validation and a confirmation.", "use": "join the next group of studios testing Fold’s paper stock library."}
  ],
};
