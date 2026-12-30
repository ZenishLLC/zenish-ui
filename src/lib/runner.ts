"use client";

import { useSyncExternalStore } from "react";

export const runners = ["npm", "pnpm", "yarn", "bun"] as const;
export type Runner = (typeof runners)[number];
const prefix: Record<Runner, string> = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx --bun" };
export const withRunner = (command: string, runner: Runner) => command.replace(/^npx (?=shadcn)/, `${prefix[runner]} `);

const key = "zenish-runner";
const listeners = new Set<() => void>();
let current: Runner | undefined;
function read(): Runner {
  if (current) return current;
  try {
    const saved = localStorage.getItem(key) as Runner | null;
    current = saved && runners.includes(saved) ? saved : "npm";
  } catch {
    current = "npm";
  }
  return current;
}

/** The reader's package manager, shared by every command on the site. */
export function useRunner() {
  const runner = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read,
    () => "npm" as const,
  );
  const choose = (next: Runner) => {
    current = next;
    try {
      localStorage.setItem(key, next);
    } catch {
      // Storage can be blocked. The choice still holds for this visit.
    }
    listeners.forEach((listener) => listener());
  };
  return [runner, choose] as const;
}
