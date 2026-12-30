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
