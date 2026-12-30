#!/usr/bin/env bash
# Installs items into a fresh app the way a reader would, then type checks and builds it.
#   scripts/try-install.sh                every item
#   scripts/try-install.sh button dialog  only these
set -euo pipefail
repo=$(cd "$(dirname "$0")/.." && pwd)
app=$(mktemp -d)
port=$((20000 + RANDOM % 20000))
server=
trap 'kill "$server" 2>/dev/null || true; rm -rf "$app"' EXIT

cd "$repo"
node scripts/build-registry.ts
items=("$@")
[ ${#items[@]} -gt 0 ] || mapfile -t items < <(node -p 'require("./public/r/registry.json").items.filter((i) => !/^theme|^skill$/.test(i.name)).map((i) => i.name).join("\n")')

node -e '
  const { createServer } = require("node:http");
  const { readFile } = require("node:fs");
  createServer((q, r) => {
    const name = /^\/r\/([\w-]+\.json)$/.exec(q.url)?.[1];
    if (!name) return r.writeHead(404).end();
    readFile(`${process.argv[1]}/r/${name}`, (e, d) => r.writeHead(e ? 404 : 200, { "content-type": "application/json" }).end(d));
  }).listen(Number(process.argv[2]), "127.0.0.1");
' "$repo/public" "$port" & server=$!

mkdir -p "$app/src/app"; cd "$app"
# Pins the same Node version for people who use mise.
if command -v mise >/dev/null; then cp "$repo/mise.toml" . && mise trust -q mise.toml; fi
node -e '
  const { dependencies: d, devDependencies: v, packageManager } = require(process.argv[1] + "/package.json");
  const pick = (from, names) => Object.fromEntries(names.map((n) => [n, from[n]]));
  const write = (file, value) => require("node:fs").writeFileSync(file, JSON.stringify(value, null, 2));
  write("package.json", { name: "try-install", private: true, type: "module", packageManager, dependencies: pick(d, ["next", "react", "react-dom"]), devDependencies: pick(v, ["typescript", "tailwindcss", "@tailwindcss/postcss", "@types/react", "@types/react-dom", "@types/node"]) });
  write("tsconfig.json", { compilerOptions: { target: "ES2022", lib: ["dom", "dom.iterable", "ES2023"], module: "esnext", moduleResolution: "bundler", jsx: "react-jsx", strict: true, noEmit: true, skipLibCheck: true, esModuleInterop: true, isolatedModules: true, resolveJsonModule: true, plugins: [{ name: "next" }], paths: { "@/*": ["./src/*"] } }, include: ["**/*.ts", "**/*.tsx"], exclude: ["node_modules"] });
  write("components.json", { $schema: "https://ui.shadcn.com/schema.json", style: "new-york", rsc: true, tsx: true, tailwind: { config: "", css: "src/app/globals.css", baseColor: "neutral", cssVariables: true }, aliases: { components: "@/components", utils: "@/lib/utils", ui: "@/components/ui", lib: "@/lib", hooks: "@/hooks" }, registries: { "@zenish": `http://127.0.0.1:${process.argv[2]}/r/{name}.json` } });
' "$repo" "$port"
echo 'export default { plugins: { "@tailwindcss/postcss": {} } };' > postcss.config.mjs
echo '@import "tailwindcss";' > src/app/globals.css
echo 'declare module "*.css";' > css.d.ts
echo 'import "./globals.css"; export default function Layout({ children }: { children: React.ReactNode }) { return <html lang="en"><body>{children}</body></html>; }' > src/app/layout.tsx
echo 'export default function Page() { return null; }' > src/app/page.tsx
pnpm install --silent
"$repo/node_modules/.bin/shadcn" add @zenish/theme @zenish/theme-jade @zenish/skill "${items[@]/#/@zenish/}" --yes > add.log 2>&1 || { tail -n 20 add.log; exit 1; }
grep -q 'oklch(0.47 0.1 166)' src/app/globals.css || { echo "The accent preset did not reach globals.css"; exit 1; }
# Import everything, so the bundler has to resolve it too.
find src/components -name '*.tsx' | sort | awk '{ sub(/^src/, "@"); sub(/\.tsx$/, ""); printf "import * as m%d from \"%s\";\n", NR, $0; list = list "m" NR ", " } END { print "export const all = [" list "];" }' > src/all.ts
echo 'import { all } from "@/all"; export default function Page() { return <p>{all.length} modules</p>; }' > src/app/page.tsx
pnpm exec tsc --noEmit
pnpm exec next build > build.log 2>&1 || { tail -n 30 build.log; exit 1; }
echo "$(find src/components src/lib src/hooks -name '*.ts*' | wc -l) files installed, type checked and built."
