import { join } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const at = (path: string) => join(import.meta.dirname, "registry", path);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@\/components\/(ui|ai|charts|blocks)\//, replacement: `${at("$1")}/` },
      { find: /^@\/(lib|hooks|demos|meta)\//, replacement: `${at("$1")}/` },
    ],
  },
  test: { environment: "jsdom", setupFiles: ["./tests/setup.ts"], globals: true },
});
