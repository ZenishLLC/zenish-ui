"use client";

import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { SegmentedControl } from "@/components/ui/segmented-control";

type Theme = "light" | "dark" | "system";

function apply(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

/** Sets `.dark` on the page and remembers the choice in `localStorage.theme`. */
export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("system");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "light" || saved === "dark") setTheme(saved);
    } catch {
      // Storage can be blocked. The toggle still works for this visit.
    }
  }, []);
  useEffect(() => {
    if (theme !== "system") return;
    const query = matchMedia("(prefers-color-scheme: dark)");
    const follow = () => apply("system");
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, [theme]);
  return (
    <SegmentedControl<Theme>
      aria-label="Theme"
      size="sm"
      className={className}
      value={theme}
      onValueChange={(next) => {
        setTheme(next);
        apply(next);
        try {
          if (next === "system") localStorage.removeItem("theme");
          else localStorage.setItem("theme", next);
        } catch {
          // See above.
        }
      }}
      options={[
        { value: "light", label: <SunIcon />, "aria-label": "Light" },
        { value: "dark", label: <MoonIcon />, "aria-label": "Dark" },
        { value: "system", label: <MonitorIcon />, "aria-label": "Match system" },
      ]}
    />
  );
}
