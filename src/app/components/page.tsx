import type { Metadata } from "next";
import { Gallery } from "@/site/components/gallery";
import { SiteFooter } from "@/site/components/site-footer";
import { SiteHeader } from "@/site/components/site-header";

export const metadata: Metadata = { title: "Components" };

export default function ComponentsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 sm:px-6">
        <h1 className="pt-10 text-3xl font-medium tracking-tight">Components</h1>
        <p className="mt-2 mb-6 max-w-xl text-base text-pretty text-muted-foreground">Every preview is the real thing. Use it here, then open it for the install command and source.</p>
        <Gallery />
      </main>
      <SiteFooter />
    </>
  );
}
