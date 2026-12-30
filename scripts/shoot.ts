/**
 * Renders demos from the static build and checks them.
 *   node scripts/shoot.ts                 every item, light and dark
 *   node scripts/shoot.ts button menu     only these
 *   --page /  shoot a site page   --width 390   --open  click the first trigger
 *   --shard 1/3  one part of the catalog, for running parts side by side
 * Fails on console errors, horizontal overflow and serious axe violations.
 * Images and contact sheets land in .shots/.
 */
import { createServer } from "node:http";
import { mkdirSync, readFileSync, statSync, existsSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { extname, join, sep } from "node:path";
import { AxeBuilder } from "@axe-core/playwright";
import { chromium } from "@playwright/test";
import catalog from "../src/generated/catalog.json" with { type: "json" };

const args = process.argv.slice(2);
const option = (name: string) => {
  const at = args.indexOf(`--${name}`);
  return at === -1 ? undefined : args.splice(at, 2)[1];
};
const flag = (name: string) => {
  const at = args.indexOf(`--${name}`);
  if (at !== -1) args.splice(at, 1);
  return at !== -1;
};
const width = Number(option("width") ?? 0);
const page = option("page");
const open = flag("open");
const [part = 1, parts = 1] = (option("shard") ?? "1/1").split("/").map(Number);
const tag = parts > 1 ? `-${part}of${parts}` : "";
const root = join(import.meta.dirname, "..");
const out = join(root, "out");
const shots = join(root, ".shots");
mkdirSync(shots, { recursive: true });

const mime: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
// The site can be built for a folder, such as /zenish-ui on GitHub Pages.
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const server = createServer((req, res) => {
  const asked = decodeURIComponent(new URL(req.url!, "http://x").pathname);
  const path = asked.startsWith(`${prefix}/`) ? asked.slice(prefix.length) : "";
  const file = path ? [path, join(path, "index.html")].map((p) => join(out, p)).find((p) => p.startsWith(out + sep) && existsSync(p) && statSync(p).isFile()) : undefined;
  if (!file) return void res.writeHead(404).end();
  res.writeHead(200, { "content-type": mime[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});
await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
const base = `http://127.0.0.1:${(server.address() as { port: number }).port}${prefix}`;

const known = catalog.flatMap((c) => c.items.map((i) => ({ name: i.name, wide: i.kind === "blocks" || !!(i as { wide?: boolean }).wide })));
const wanted = (args.length ? known.filter((i) => args.includes(i.name)) : known).filter((_, i) => i % parts === part - 1);
const jobs = page
  ? [{ name: `page${page.replace(/\W+/g, "-")}`, url: page, wide: true }]
  : wanted.map((i) => ({ ...i, url: `/preview/${i.name}/` }));
const unknown = page ? [] : args.filter((a) => !known.some((i) => i.name === a));
if (unknown.length) throw new Error(`Not in the catalog: ${unknown.join(", ")}`);

const browser = await chromium.launch();
const failures: string[] = [];
const images: { name: string; scheme: string; file: string }[] = [];
const queue = [...jobs];
const workers = Math.max(2, Math.min(6, Math.floor(availableParallelism() / 3)));

/** One load covers both themes: shoot light, flip the class, shoot dark. */
async function worker() {
  for (let job = queue.shift(); job; job = queue.shift()) {
    const { name, wide, url } = job;
    const context = await browser.newContext({
      viewport: { width: width || (wide ? 1280 : 520), height: wide ? 860 : 400 },
      colorScheme: "light",
      deviceScaleFactor: 1.5,
    });
    const tab = await context.newPage();
    let scheme: "light" | "dark" = "light";
    const fail = (text: string) => failures.push(`${name} (${scheme}): ${text}`);
    tab.on("console", (m) => m.type() === "error" && fail(m.text().slice(0, 300)));
    tab.on("response", (r) => r.status() >= 400 && fail(`${r.status()} for ${new URL(r.url()).pathname}`));
    tab.on("pageerror", (e) => fail(e.message.slice(0, 300)));
    try {
      await tab.goto(base + url, { waitUntil: "load" });
      await tab.waitForFunction(() => !document.querySelector("[data-preview]") || !!document.querySelector("[data-preview] [data-ready]"), undefined, { timeout: 10_000 });
      await tab.evaluate(() => document.fonts.ready);
      await tab.waitForTimeout(900);
      if (page) {
        // Previews load as they come near, so walk the page once.
        await tab.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 500) {
            scrollTo(0, y);
            await new Promise((done) => setTimeout(done, 60));
          }
          scrollTo(0, 0);
        });
        await tab.waitForTimeout(1200);
      }
      if (open) {
        await tab.evaluate(() => document.querySelectorAll("[aria-hidden=true]").forEach((e) => e.setAttribute("data-always-hidden", "")));
        await tab.locator("main button, main [role=combobox]").filter({ visible: true }).first().click({ position: { x: 10, y: 10 }, timeout: 4000 });
      }
      for (scheme of ["light", "dark"] as const) {
        for (const frame of tab.frames()) await frame.evaluate((dark) => document.documentElement.classList.toggle("dark", dark), scheme === "dark").catch(() => {});
        await tab.waitForTimeout(350);
        const spill = await tab.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (spill > 1) fail(`page scrolls sideways by ${spill}px`);
        const axe = await new AxeBuilder({ page: tab }).exclude("[data-base-ui-focus-guard]").disableRules(["page-has-heading-one", "region", "landmark-one-main"]).analyze();
        for (const v of axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical")) {
          // An open popup hides the page behind it and unhides it before focus leaves, so only judge what was hidden before.
          if (open && v.id === "aria-hidden-focus") {
            const always = await tab.evaluate((targets) => targets.map((t) => !!document.querySelector(t)?.hasAttribute("data-always-hidden")), v.nodes.map((n) => String(n.target[0])));
            v.nodes = v.nodes.filter((_, i) => always[i]);
          }
          if (!v.nodes.length) continue;
          fail(`${v.id} on ${v.nodes.slice(0, 3).map((n) => `${n.target.join(" ")} [${(n.any[0]?.message ?? n.all[0]?.message ?? "").slice(0, 150)}]`).join("; ")}`);
        }
        const file = `${name}-${scheme}${open ? "-open" : ""}${width ? `-${width}` : ""}.png`;
        await tab.screenshot({ path: join(shots, file), fullPage: wide });
        images.push({ name, scheme, file });
      }
    } catch (error) {
      fail(String(error).slice(0, 300));
    }
    await context.close();
  }
}
await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, worker));

console.log(images.filter((i) => jobs.length === 1 || jobs.find((j) => j.name === i.name)?.wide).map((i) => `.shots/${i.file}`).join("\n"));
if (!page && jobs.length > 1) {
  const small = images.filter((i) => !jobs.find((j) => j.name === i.name)?.wide).sort((a, b) => a.name.localeCompare(b.name) || b.scheme.localeCompare(a.scheme));
  for (let i = 0; i < small.length; i += 24) {
    const cells = small.slice(i, i + 24).map((s) => `<figure><img src="data:image/png;base64,${readFileSync(join(shots, s.file)).toString("base64")}"><figcaption>${s.name}</figcaption></figure>`);
    const sheet = await browser.newPage({ viewport: { width: 1640, height: 900 } });
    await sheet.setContent(`<style>body{margin:8px;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;font:12px sans-serif;background:#888}figure{margin:0}img{width:100%;display:block}figcaption{color:#fff}</style>${cells.join("")}`);
    const name = `sheet${tag}-${i / 24 + 1}${open ? "-open" : ""}${width ? `-${width}` : ""}.png`;
    await sheet.screenshot({ path: join(shots, name), fullPage: true });
    await sheet.close();
    console.log(`.shots/${name}`);
  }
}
await browser.close();
server.close();
writeFileSync(join(shots, `failures${tag}${open ? "-open" : ""}${width ? `-${width}` : ""}.txt`), [...new Set(failures)].join("\n"));
console.log(failures.length ? `${failures.length} problem(s):\n${[...new Set(failures)].join("\n")}` : `${jobs.length} item(s) clean in light and dark.`);
process.exit(failures.length ? 1 : 0);
