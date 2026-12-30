import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { TableOfContents } from "@/components/ui/table-of-contents";
import { DocsNav } from "@/site/components/docs-nav";
import { GuideBody, headingId } from "@/site/components/guide";
import { SiteFooter } from "@/site/components/site-footer";
import { SiteHeader } from "@/site/components/site-header";
import { guides } from "@/site/lib/catalog";
import { guideHref } from "@/site/lib/menu";
import { pageMeta } from "@/site/lib/page-meta";
import { asset, repoUrl } from "@/site/lib/site";

type Params = { params: Promise<{ slug?: string[] }> };
export const dynamicParams = false;
export const generateStaticParams = () => guides.map((guide) => ({ slug: guide.slug === "introduction" ? [] : [guide.slug] }));

async function find(params: Params["params"]) {
  const slug = (await params).slug?.[0] ?? "introduction";
  return guides.findIndex((guide) => guide.slug === slug);
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const guide = guides[await find(params)]!;
  return pageMeta(guideHref(guide.slug), guide.title, guide.description);
}

const quiet = "rounded-md text-[13px] text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export default async function GuidePage({ params }: Params) {
  const at = await find(params);
  const guide = guides[at]!;
  const previous = guides[at - 1];
  const next = guides[at + 1];
  const headings = [...guide.body.replace(/```[\s\S]*?```/g, "").matchAll(/^## (.+)$/gm)].map(([, text]) => ({ id: headingId(text!), label: text!.replace(/`/g, "") }));
  return (
    <>
      <SiteHeader />
      <div className="mx-auto flex max-w-7xl gap-10 px-4 sm:px-6">
        <DocsNav />
        <main id="content" className="mx-auto min-w-0 max-w-2xl flex-1 py-10">
          <h1 className="text-3xl font-medium tracking-tight">{guide.title}</h1>
          <p className="mt-2 mb-8 text-base/7 text-pretty text-muted-foreground">{guide.description}</p>
          <GuideBody body={guide.body} />
          <div className="mt-12 flex flex-wrap gap-x-5 gap-y-2">
            <a href={`${repoUrl}/edit/main/docs/${guide.slug}.md`} className={quiet}>Edit this page</a>
            <a href={asset(`/docs/${guide.slug}.md`)} className={quiet}>Read as Markdown</a>
          </div>
          <nav aria-label="Next and previous" className="mt-6 flex justify-between gap-3 border-t border-border pt-6">
            {previous ? (
              <Link href={guideHref(previous.slug)} className={`${quiet} flex items-center gap-2`}>
                <ArrowLeftIcon className="size-4 rtl:-scale-x-100" /> {previous.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={guideHref(next.slug)} className={`${quiet} flex items-center gap-2`}>
                {next.title} <ArrowRightIcon className="size-4 rtl:-scale-x-100" />
              </Link>
            ) : null}
          </nav>
        </main>
        <div className="sticky top-14 hidden h-fit w-48 shrink-0 py-11 xl:block">{headings.length > 1 ? <TableOfContents items={headings} /> : null}</div>
      </div>
      <SiteFooter />
    </>
  );
}
