import type { Metadata } from "next";
import { Demo } from "@/site/components/demo";
import { allItems, findItem, isPage } from "@/site/lib/catalog";

type Params = { params: Promise<{ name: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => allItems.map((item) => ({ name: item.name }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: `${findItem((await params).name)!.title} preview`, robots: { index: false } };
}

/** A bare demo on a tray, used by the frames on the site, the visual checks and the full page view. */
export default async function Preview({ params }: Params) {
  const { name } = await params;
  return (
    <main data-preview={name} className={isPage(findItem(name)!) ? "min-h-dvh bg-background" : "grid min-h-dvh grid-cols-[minmax(0,1fr)] place-items-center bg-tray p-8"}>
      <Demo name={name} eager />
    </main>
  );
}
