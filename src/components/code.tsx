import { codeToHtml } from "shiki";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";

/** Highlighted at build time, so readers download no highlighter. */
export async function Code({ code, lang = "tsx", className }: { code: string; lang?: string; className?: string }) {
  const html = await codeToHtml(code.trim(), { lang, themes: { light: "github-light-high-contrast", dark: "github-dark-high-contrast" }, defaultColor: false });
  return (
    <div className={cn("group/code relative min-w-0 rounded-2xl border border-border bg-card shadow-xs", className)}>
      <CopyButton value={code.trim()} aria-label="Copy code" variant="outline" className="absolute end-2.5 top-2.5 z-1" />
      <div dir="ltr" className="zenish-code max-h-140 overflow-auto rounded-[inherit] text-[12.5px]/5.5" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

export function Command({ value, className }: { value: string; className?: string }) {
  return (
    <div className={cn("flex min-w-0 items-center rounded-xl border border-border bg-card py-1.5 ps-3.5 pe-1.5 shadow-xs", className)}>
      <code dir="ltr" tabIndex={0} className="min-w-0 flex-1 overflow-x-auto py-1 font-mono text-[12.5px] whitespace-nowrap outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-ring">
        {value}
      </code>
      <CopyButton value={value} aria-label="Copy command" />
    </div>
  );
}
