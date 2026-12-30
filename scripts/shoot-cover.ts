/**
 * Draws the README and link preview images from the real components.
 *   pnpm build && node scripts/shoot-cover.ts
 */
import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { extname, join, sep } from "node:path";
import { chromium } from "@playwright/test";

const root = join(import.meta.dirname, "..");
const out = join(root, "out");
const mime: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url!, "http://x").pathname).slice(prefix.length);
  const file = join(out, path.endsWith("/") ? `${path}index.html` : path);
  if (!file.startsWith(out + sep) || !existsSync(file)) return void res.writeHead(404).end();
  res.writeHead(200, { "content-type": mime[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});
await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
const base = `http://127.0.0.1:${(server.address() as { port: number }).port}${prefix}`;

const browser = await chromium.launch();
async function draw(kind: "share" | "wall", scheme: "light" | "dark", file: string, scale: number) {
  const tab = await browser.newPage({ viewport: { width: 1240, height: 760 }, colorScheme: scheme, deviceScaleFactor: scale });
  await tab.goto(`${base}/cover/${kind}/`, { waitUntil: "load" });
  await tab.waitForFunction(() => document.querySelectorAll("main [data-ready]").length === document.querySelectorAll("main .isolate").length);
  await tab.evaluate(() => document.fonts.ready);
  // Charts draw themselves in.
  await tab.waitForTimeout(2000);
  await tab.locator("main").screenshot({ path: join(root, file) });
  await tab.close();
}
await Promise.all([draw("share", "light", "public/share.png", 1), draw("wall", "light", "assets/preview-light.png", 1.5), draw("wall", "dark", "assets/preview-dark.png", 1.5)]);
await browser.close();
server.close();
console.log("Wrote public/share.png, assets/preview-light.png and assets/preview-dark.png.");
