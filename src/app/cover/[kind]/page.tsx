import type { Metadata } from "next";
import { cn } from "@/lib/utils";
import { Demo } from "@/site/components/demo";
import { Logo } from "@/site/components/logo";
import { allItems } from "@/site/lib/catalog";

export const metadata: Metadata = { title: "Cover", robots: { index: false } };
export const dynamicParams = false;
export const generateStaticParams = () => [{ kind: "share" }, { kind: "wall" }];

const pieces = {
  share: [
    ["calendar", "weather-card", "prompt-input"],
    ["donut-chart", "ticket", "approval-card"],
  ],
  wall: [
    ["prompt-input", "area-chart", "image-compare"],
    ["tool-call", "calendar", "weather-card"],
    ["donut-chart", "ticket", "agent-roster"],
  ],
};
const heights: Record<string, string> = { "prompt-input": "h-48", "area-chart": "h-88", "image-compare": "h-72", "tool-call": "h-60", calendar: "h-92", "weather-card": "h-72", "donut-chart": "h-80", ticket: "h-80", "agent-roster": "h-68", "approval-card": "h-52" };

/** Not part of the site. scripts/shoot-cover.ts turns it into the README and link preview images. */
export default async function Cover({ params }: { params: Promise<{ kind: string }> }) {
  const kind = (await params).kind as keyof typeof pieces;
  const share = kind === "share";
  return (
    <main className={cn("flex overflow-hidden bg-background", share ? "h-[630px] w-[1200px]" : "h-[760px] w-[1240px]")}>
      {share ? (
        <div className="flex w-[31rem] shrink-0 flex-col justify-between p-14 pe-4">
          <p className="flex items-center gap-3 text-2xl font-medium tracking-tight"><Logo className="size-10" /> Zenish UI</p>
          <div>
            <h1 className="text-[3.375rem]/[1.04] font-medium tracking-[-0.04em] whitespace-nowrap">Good interfaces,<br />installed by name</h1>
            <p className="mt-6 text-xl/8 text-muted-foreground">{allItems.length} open source React components, charts, agent interfaces and screens.</p>
          </div>
        </div>
      ) : null}
      <div className={cn("grid flex-1 content-start gap-3", share ? "-mt-10 w-[45rem] shrink-0 grid-cols-2 pe-4" : "grid-cols-3 p-3")}>
        {pieces[kind].map((column, i) => (
          <div key={i} className={cn("flex min-w-0 flex-col gap-3", share && i === 1 && "-mt-16")}>
            {column.map((name) => (
              <div key={name} className={cn("relative isolate grid grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden rounded-3xl bg-tray p-4", heights[name])}>
                <Demo name={name} eager />
              </div>
            ))}
          </div>
        ))}
      </div>
    </main>
  );
}
