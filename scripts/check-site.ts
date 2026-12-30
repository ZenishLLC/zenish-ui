/**
 * Follows every link, frame and asset in the built site, the way GitHub Pages would serve it.
 *   NEXT_PUBLIC_BASE_PATH=/zenish-ui node scripts/check-site.ts
 * Fails when something inside the site leads nowhere, including #anchors.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, posix } from "node:path";

const out = join(import.meta.dirname, "..", "out");
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const site = "https://zenishllc.github.io/zenish-ui";
const pages = readdirSync(out, { recursive: true, encoding: "utf8" }).filter((path) => path.endsWith(".html"));
const ids = new Map<string, Set<string>>();
const problems = new Map<string, string>();
let count = 0;

const html = (page: string) => readFileSync(join(out, page), "utf8");
function anchors(page: string) {
  let found = ids.get(page);
  if (!found) {
    found = new Set([...html(page).matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]!));
    ids.set(page, found);
  }
  return found;
}

/** The file a path is served from, or nothing. */
function serve(path: string) {
  const file = decodeURIComponent(path).replace(/^\//, "");
  const full = join(out, file);
  if (path.endsWith("/")) return existsSync(join(full, "index.html")) ? join(file, "index.html") : undefined;
  return existsSync(full) && statSync(full).isFile() ? file : undefined;
}

for (const page of pages) {
  // Demos link to pages of imaginary apps, so only the site's own pages are followed.
  if (page.startsWith("preview/")) continue;
  const here = `/${page.replace(/index\.html$/, "")}`;
  const markup = html(page).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, (tag) => tag.slice(0, tag.indexOf(">") + 1)).replace(/<pre\b[\s\S]*?<\/pre>/g, "");
  for (const [, raw] of markup.replace(/<link rel="preconnect"[^>]*>/g, "").matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    const link = raw!.replaceAll("&amp;", "&");
    if (/^(https?:|mailto:|data:|blob:)/.test(link) && !link.startsWith(site)) continue;
    count += 1;
    const local = link.startsWith(site) ? link.slice(site.length) || "/" : link;
    const [path = "", hash] = local.split("#");
    let target = path;
    if (!link.startsWith(site)) {
      if (path.startsWith("/")) {
        if (!path.startsWith(`${prefix}/`)) {
          problems.set(link, `${here} links outside ${prefix || "the site"}`);
          continue;
        }
        target = path.slice(prefix.length);
      } else target = path ? posix.join(here, path) : here;
    }
    const file = serve(target.split("?")[0]!);
    if (!file) problems.set(link, `${here} links to nothing`);
    // A bare #anchor on an item's page belongs to its demo.
    else if (hash && file.endsWith(".html") && !(local.startsWith("#") && here.startsWith("/components/")) && !anchors(file).has(hash)) problems.set(link, `${here} links to a missing section`);
  }
}

for (const file of ["404.html", "share.png", "llms.txt", "sitemap.xml", "r/registry.json", "r/button.json", "docs/button.md", "docs/installation.md"]) {
  if (!existsSync(join(out, file))) problems.set(file, "missing from the site");
}
if (problems.size) {
  console.error(`${problems.size} broken link(s):\n${[...problems].slice(0, 60).map(([link, reason]) => `  ${link}: ${reason}`).join("\n")}`);
  process.exit(1);
}
console.log(`${count} links across ${pages.filter((page) => !page.startsWith("preview/")).length} pages all lead somewhere.`);
