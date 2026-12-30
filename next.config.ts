import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  reactStrictMode: true,
  images: { unoptimized: true },
  // GitHub Pages serves the site from /zenish-ui, and needs a folder per page.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  trailingSlash: true,
  // AGENTS.md is written by hand here, so the dev server must not add to it.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
