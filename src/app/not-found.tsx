import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { SiteFooter } from "@/site/components/site-footer";
import { SiteHeader } from "@/site/components/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="content" className="mx-auto flex min-h-[60dvh] max-w-7xl flex-col items-start justify-center px-4 sm:px-6">
        <h1 className="text-3xl font-medium tracking-tight">There is nothing at this address</h1>
        <p className="mt-2 max-w-md text-base text-pretty text-muted-foreground">The item may have been renamed. Search for it, or browse the full list.</p>
        <ButtonLink className="mt-6" render={<Link href="/components/" />}>Browse components</ButtonLink>
      </main>
      <SiteFooter />
    </>
  );
}
