import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CopyButton } from "@/components/ui/copy-button";
import { Tab, Tabs, TabsList, TabsPanel } from "@/components/ui/tabs";
import { Code } from "@/site/components/code";
import { Command } from "@/site/components/command";
import { ComponentNav } from "@/site/components/component-nav";
import { PreviewFrame } from "@/site/components/preview-frame";
import { PropsReference } from "@/site/components/props-reference";
import { SiteFooter } from "@/site/components/site-footer";
import { SiteHeader } from "@/site/components/site-header";
import { allItems, api, findItem, isPage } from "@/site/lib/catalog";
import { categoryHref, itemHref } from "@/site/lib/menu";
import { pageMeta } from "@/site/lib/page-meta";
import { agentPrompt, asset, installCommand, repoUrl } from "@/site/lib/site";

type Params = { params: Promise<{ name: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => allItems.map((item) => ({ name: item.name }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const item = findItem((await params).name)!;
  return pageMeta(itemHref(item.name), item.title, `${item.description} Free React source for Tailwind CSS.`);
}

const file = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const aside = "text-brand underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const step = "flex items-center gap-2 rounded-md text-[13px] text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export default async function ComponentPage({ params }: Params) {
  const { name } = await params;
  const at = allItems.findIndex((entry) => entry.name === name);
  const item = allItems[at]!;
  const previous = allItems[at - 1];
  const next = allItems[at + 1];
  const reference = api[item.name]!;
  const parts = item.local.filter((dep) => findItem(dep));
  return (
    <>
      <SiteHeader />
      <div className="mx-auto flex max-w-7xl gap-6 px-4 sm:px-6">
        <ComponentNav />
        <main id="content" className="min-w-0 flex-1 py-8 lg:ps-4">
          <Link href={categoryHref(item.category.slug)} className="text-[13px] text-muted-foreground hover:text-foreground">
            {item.category.title}
          </Link>
          <div className="mt-1 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div>
              <h1 className="text-3xl font-medium tracking-tight">{item.title}</h1>
              <p className="mt-2 max-w-2xl text-base text-pretty text-muted-foreground">{item.description}</p>
            </div>
            <CopyButton variant="outline" label="Copy prompt" title="Copies an instruction for your coding agent" value={agentPrompt(item.name, item.title)} />
          </div>
          <div className="mt-6">
            <PreviewFrame name={item.name} title={item.title} page={isPage(item)} />
          </div>

          <div className="mt-10 grid gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,1fr)_16rem]">
            <aside className="grid content-start gap-6 text-[13px] sm:max-xl:grid-cols-2 xl:order-last">
              <div>
                <h2 className="mb-1 font-medium">Use it for</h2>
                <p className="text-pretty text-muted-foreground first-letter:uppercase">{item.use}</p>
              </div>
              {item.avoid ? (
                <div>
                  <h2 className="mb-1 font-medium">Not for</h2>
                  <p className="text-pretty text-muted-foreground first-letter:uppercase">{item.avoid}</p>
                </div>
              ) : null}
              {parts.length ? (
                <div>
                  <h2 className="mb-1.5 font-medium">Built with</h2>
                  <ul className="flex flex-wrap gap-1.5">
                    {parts.map((dep) => (
                      <li key={dep}>
                        <Link href={itemHref(dep)} prefetch={false} className="block rounded-md bg-foreground/[0.06] px-2 py-0.5 transition-colors outline-none hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-ring">
                          {findItem(dep)!.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {item.npm.length ? (
                <div>
                  <h2 className="mb-1 font-medium">Packages</h2>
                  <p className="font-mono text-xs/5 text-muted-foreground wrap-anywhere">{item.npm.join(", ")}</p>
                </div>
              ) : null}
              <ul className="flex flex-col items-start gap-1.5">
                <li><a href={asset(`/docs/${item.name}.md`)} className={aside}>Read as Markdown</a></li>
                <li><a href={`${repoUrl}/blob/main/${item.path}`} className={aside}>Source on GitHub</a></li>
              </ul>
            </aside>
            <div className="flex min-w-0 flex-col gap-10">
              <section>
                <h2 className="mb-3 text-base font-medium">Install</h2>
                <Command choice value={installCommand(item.name)} />
                <p className="mt-2 text-[13px] text-muted-foreground">
                  New here? <Link href="/docs/installation/" className={aside}>Set up your project</Link> first.
                </p>
              </section>
              <section className="min-w-0">
                <h2 className="mb-3 text-base font-medium">Code</h2>
                <Tabs defaultValue="example">
                  <TabsList>
                    <Tab value="example">Example</Tab>
                    <Tab value="source">Source</Tab>
                  </TabsList>
                  <TabsPanel value="example">
                    <Code code={file(`registry/demos/${item.name}.tsx`)} />
                  </TabsPanel>
                  <TabsPanel value="source">
                    <Code code={file(item.path)} />
                  </TabsPanel>
                </Tabs>
              </section>
              {reference.components.length ? (
                <section className="min-w-0">
                  <h2 className="mb-3 text-base font-medium">Props</h2>
                  <PropsReference api={reference} />
                </section>
              ) : null}
            </div>
          </div>

          <nav aria-label="Next and previous" className="mt-14 flex justify-between gap-3 border-t border-border pt-6">
            {previous ? (
              <Link href={itemHref(previous.name)} className={step}>
                <ArrowLeftIcon className="size-4 rtl:-scale-x-100" /> {previous.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={itemHref(next.name)} className={`${step} text-end`}>
                {next.title} <ArrowRightIcon className="size-4 rtl:-scale-x-100" />
              </Link>
            ) : null}
          </nav>
        </main>
      </div>
      <SiteFooter />
    </>
  );
}
