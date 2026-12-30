import Link from "next/link";
import { guideHref } from "../lib/menu";
import { asset, repoUrl } from "../lib/site";
import { Logo } from "./logo";
import { mainLinks } from "./site-links";

const columns = [
  { title: "Library", links: mainLinks.filter((link) => link.href !== "/docs/") },
  {
    title: "Docs",
    links: [
      { href: guideHref("installation"), label: "Installation" },
      { href: guideHref("coding-agents"), label: "Coding agents" },
      { href: guideHref("theming"), label: "Theming" },
      { href: guideHref("updating"), label: "Updating" },
    ],
  },
  {
    title: "Project",
    links: [
      { href: repoUrl, label: "GitHub" },
      { href: `${repoUrl}/issues`, label: "Report a problem" },
      { href: `${repoUrl}/blob/main/CONTRIBUTING.md`, label: "Contribute" },
      { href: asset("/llms.txt"), label: "llms.txt" },
    ],
  },
];
const style = "rounded-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto grid max-w-7xl gap-x-8 gap-y-10 px-4 py-12 text-[13px] sm:px-6 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex flex-col gap-2">
          <span className="flex items-center gap-2 text-sm font-medium">
            <Logo className="size-5" /> Zenish UI
          </span>
          <p className="max-w-xs text-pretty text-muted-foreground">Open source under the MIT license. The code you install is yours.</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-12 gap-y-8 sm:grid-cols-3 md:gap-x-16">
          {columns.map((column) => (
            <div key={column.title}>
              <p className="mb-2.5 font-medium">{column.title}</p>
              <ul className="flex flex-col gap-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith("/") && link.label !== "llms.txt" ? (
                      <Link href={link.href} className={style}>{link.label}</Link>
                    ) : (
                      <a href={link.href} className={style}>{link.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
