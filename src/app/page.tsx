import Link from "next/link";
import { Demo } from "@/site/components/demo";
import { catalog } from "@/site/lib/catalog";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      {catalog.map((category) => (
        <section key={category.slug} className="mb-12">
          <h2 className="mb-4 text-base font-medium">{category.title}</h2>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {category.items.map((item) => (
              <article key={item.name} className="rounded-2xl border border-border bg-card p-1 shadow-sm">
                <div className="relative grid h-64 place-items-center overflow-hidden rounded-[14px] bg-tray p-4">
                  <Demo name={item.name} />
                </div>
                <Link href={`/preview/${item.name}`} className="block px-3 py-2.5 font-medium">
                  {item.title}
                </Link>
              </article>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
