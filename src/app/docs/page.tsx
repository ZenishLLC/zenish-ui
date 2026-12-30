import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { AccentPicker } from "@/site/components/accent-picker";
import { Code, Command } from "@/site/components/code";
import { SiteFooter } from "@/site/components/site-footer";
import { SiteHeader } from "@/site/components/site-header";
import { installCommand, repo } from "@/site/lib/catalog";

export const metadata: Metadata = { title: "Docs", description: "Install Zenish UI, theme it and set up your coding agent." };

const sections = [
  { id: "install", title: "Install" },
  { id: "agents", title: "Coding agents" },
  { id: "theme", title: "Theme" },
  { id: "motion", title: "Motion" },
  { id: "access", title: "Accessibility" },
  { id: "update", title: "Update" },
];

function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className="flex min-w-0 scroll-mt-24 flex-col gap-4 [&_code:not(pre_code)]:font-mono [&_code:not(pre_code)]:text-[0.9em] [&_p]:text-pretty">
      <h2 className="text-xl font-medium tracking-tight">{sections.find((section) => section.id === id)!.title}</h2>
      {children}
    </section>
  );
}

const themeExample = `:root {
  --radius: 0.5rem;                      /* every corner follows */
  --brand: oklch(0.5 0.12 165);          /* selection, focus and links */
  --ring: var(--brand);
  --primary: oklch(0.225 0.007 264);     /* the main action */
}

.dark {
  --brand: oklch(0.76 0.13 165);
}`;

const motionExample = `import { motion, useReducedMotion } from "motion/react";
import { instant, motionPresets } from "@/lib/motion";

const reduce = useReducedMotion();

<motion.div layout transition={reduce ? instant : motionPresets.glide} />`;

export default function DocsPage() {
  return (
    <>
      <SiteHeader />
      <div className="mx-auto flex max-w-5xl gap-12 px-4 sm:px-6">
        <nav aria-label="On this page" className="sticky top-14 hidden h-fit w-40 shrink-0 py-10 md:block">
          <ul className="flex flex-col gap-1">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="block rounded-md py-1 text-[13px] text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <main className="flex min-w-0 max-w-2xl flex-1 flex-col gap-14 py-10 text-[15px]/7">
          <div>
            <h1 className="text-3xl font-medium tracking-tight">Docs</h1>
            <p className="mt-2 text-base/7 text-pretty text-muted-foreground">Zenish UI is source code, not a package. The shadcn CLI copies each item into your project, and from then on you own it.</p>
          </div>
          <Section id="install">
            <p>You need React 19 and Tailwind CSS v4. If your project has no <code>components.json</code>, create one first.</p>
            <Command value="npx shadcn@latest init" />
            <p>Install the theme once. It adds the color, depth, radius and motion tokens to your global stylesheet.</p>
            <Command value={installCommand("theme")} />
            <p>Then add what you need. Anything an item builds on comes with it.</p>
            <Command value={`${installCommand("dialog")} ${repo}/data-table`} />
            <p className="text-[13px]/6 text-muted-foreground">While the repository is private, sign in with <code>gh auth login</code> or set <code>GH_TOKEN</code>. The CLI uses that access to read it.</p>
          </Section>
          <Section id="agents">
            <p>Add the skill to give Claude Code the catalog and the design rules. It loads by itself when a task involves an interface.</p>
            <Command value={installCommand("skill")} />
            <p>
              Any other agent can read <a href="/llms.txt" className="text-brand underline decoration-brand/35 underline-offset-4 hover:decoration-brand">llms.txt</a>, which lists every item with when to use it. Each item also has a Markdown page with its example and full source, such as{" "}
              <a href="/docs/button.md" className="text-brand underline decoration-brand/35 underline-offset-4 hover:decoration-brand">button.md</a>.
            </p>
            <p>Agents can search and inspect items from the terminal too.</p>
            <Command value={`npx shadcn@latest search ${repo} -q table`} />
            <Command value={`npx shadcn@latest view ${repo}/data-table`} />
          </Section>
          <Section id="theme">
            <p>Everything reads from CSS variables, so a new look is a few lines in your stylesheet. Dark mode turns on with a <code>dark</code> class on the page.</p>
            <p>Try a ready-made accent. This page changes with it.</p>
            <AccentPicker />
            <p>Or set your own.</p>
            <Code code={themeExample} lang="css" />
            <p>Names follow shadcn/ui, so existing themes and components work together. Zenish adds <code>tray</code> for recessed groups, <code>brand</code> for selection, and <code>success</code> and <code>warning</code> for status.</p>
          </Section>
          <Section id="motion">
            <p>Animated items share five presets, picked by feel: <code>snap</code>, <code>glide</code>, <code>bounce</code>, <code>settle</code> and <code>fade</code>. Change one and every item that uses it follows.</p>
            <Code code={motionExample} />
            <p>When someone asks their system for less motion, movement becomes instant and loops stop.</p>
          </Section>
          <Section id="access">
            <p>Focus, dismissal and keyboard behavior come from Base UI. Every example is checked in light and dark for contrast, names and roles, and for sideways scrolling on a phone.</p>
            <p>Right-to-left layouts work once you set <code>dir=&quot;rtl&quot;</code> on the page and wrap the app in the Base UI <code>DirectionProvider</code>.</p>
          </Section>
          <Section id="update">
            <p>See what changed in an item before you take the new version. Drop the flag to install it, and add <code>--overwrite</code> to replace your copy.</p>
            <Command value={`${installCommand("button")} --diff`} />
            <p>
              Ready to build? <Link href="/components" className="text-brand underline decoration-brand/35 underline-offset-4 hover:decoration-brand">Browse the components</Link>.
            </p>
          </Section>
        </main>
      </div>
      <SiteFooter />
    </>
  );
}
