import Link from "next/link";
import { repo } from "../lib/catalog";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-8 text-[13px] text-muted-foreground sm:px-6">
        <span className="flex items-center gap-2 text-foreground">
          <Logo className="size-5" /> Zenish UI
        </span>
        <span>MIT licensed</span>
        <nav aria-label="Footer" className="flex flex-wrap gap-5 sm:ms-auto">
          <Link href="/components" className="hover:text-foreground">Components</Link>
          <Link href="/docs" className="hover:text-foreground">Docs</Link>
          <a href="/llms.txt" className="hover:text-foreground">llms.txt</a>
          <a href={`https://github.com/${repo}`} className="hover:text-foreground">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}
