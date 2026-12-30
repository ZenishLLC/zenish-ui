import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Tab, Tabs, TabsList, TabsPanel } from "@/components/ui/tabs";
import { Code, Command } from "@/site/components/code";
import { ComponentNav } from "@/site/components/component-nav";
import { PreviewFrame } from "@/site/components/preview-frame";
import { SiteHeader } from "@/site/components/site-header";
import { allItems, installCommand } from "@/site/lib/catalog";

type Params = { params: Promise<{ name: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => allItems.map((item) => ({ name: item.name }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { name } = await params;
  const item = allItems.find((entry) => entry.name === name)!;
  return { title: item.title, description: item.description };
}

const file = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

export default async function ComponentPage({ params }: Params) {
  const { name } = await params;
  const at = allItems.findIndex((entry) => entry.name === name);
  const item = allItems[at]!;
  const previous = allItems[at - 1];
  const next = allItems[at + 1];
  const listed = new Set(allItems.map((entry) => entry.name));
  return (
    <>
      <SiteHeader />
      <div className="mx-auto flex max-w-7xl gap-6 px-4 sm:px-6">
        <ComponentNav />
        <main className="min-w-0 flex-1 py-8 lg:ps-4">
          <Link href={`/components#${item.category.slug}`} className="text-[13px] text-muted-foreground hover:text-foreground">
            {item.category.title}
          </Link>
          <h1 className="mt-1 text-3xl font-medium tracking-tight">{item.title}</h1>
          <p className="mt-2 max-w-2xl text-base text-pretty text-muted-foreground">{item.description}</p>
          <div className="mt-6">
            <PreviewFrame name={item.name} title={item.title} page={item.kind === "blocks" || !!item.wide} />
          </div>

          <div className="mt-10 grid gap-10 xl:grid-cols-[minmax(0,1fr)_17rem]">
            <div className="flex min-w-0 flex-col gap-10">
              <section>
                <h2 className="mb-3 text-base font-medium">Install</h2>
                <Command value={installCommand(item.name)} />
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
            </div>
            <aside className="flex flex-col gap-6 text-[13px]">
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
              {item.local.some((dep) => listed.has(dep)) ? (
                <div>
                  <h2 className="mb-1.5 font-medium">Built with</h2>
                  <ul className="flex flex-wrap gap-1.5">
                    {item.local
                      .filter((dep) => listed.has(dep))
                      .map((dep) => (
                        <li key={dep}>
                          <Link href={`/components/${dep}`} className="block rounded-md bg-foreground/[0.06] px-2 py-0.5 transition-colors hover:bg-foreground/10">
                            {dep}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </div>
              ) : null}
              {item.npm.length ? (
                <div>
                  <h2 className="mb-1 font-medium">Packages</h2>
                  <p className="font-mono text-xs/5 text-muted-foreground">{item.npm.join(", ")}</p>
                </div>
              ) : null}
              <a href={`/docs/${item.name}.md`} className="text-brand underline-offset-4 hover:underline">
                Read as Markdown
              </a>
            </aside>
          </div>

          <nav aria-label="Next and previous" className="mt-14 grid grid-cols-2 gap-3 border-t border-border pt-6">
            {previous ? (
              <Link href={`/components/${previous.name}`} className="flex items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground">
                <ArrowLeftIcon className="size-4 rtl:-scale-x-100" /> {previous.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={`/components/${next.name}`} className="flex items-center justify-end gap-2 text-end text-[13px] text-muted-foreground hover:text-foreground">
                {next.title} <ArrowRightIcon className="size-4 rtl:-scale-x-100" />
              </Link>
            ) : null}
          </nav>
        </main>
      </div>
    </>
  );
}
