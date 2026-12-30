import { Demo } from "@/site/components/demo";
import { allItems } from "@/site/lib/catalog";

export const dynamicParams = false;
export const generateStaticParams = () => allItems.map((item) => ({ name: item.name }));

/** A bare demo on a tray, used by the visual checks and the full screen view. */
export default async function Preview({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const item = allItems.find((entry) => entry.name === name);
  const wide = item?.wide || item?.kind === "blocks";
  return (
    <main data-preview={name} className={wide ? "min-h-dvh bg-background" : "grid min-h-dvh grid-cols-[minmax(0,1fr)] place-items-center bg-tray p-8"}>
      <Demo name={name} eager />
    </main>
  );
}
