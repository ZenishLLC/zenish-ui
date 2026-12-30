/** Accent presets. Each changes links, focus, controls and the first chart color, so everything else keeps its contrast. */
export type ThemePreset = { name: string; title: string; light: { brand: string; chart: string }; dark: { brand: string; chart: string } };

export const presets: ThemePreset[] = [
  { name: "blue", title: "Blue", light: { brand: "oklch(0.5 0.17 262)", chart: "oklch(0.52 0.17 260)" }, dark: { brand: "oklch(0.71 0.14 258)", chart: "oklch(0.57 0.165 262)" } },
  { name: "jade", title: "Jade", light: { brand: "oklch(0.47 0.1 166)", chart: "oklch(0.6 0.125 166)" }, dark: { brand: "oklch(0.76 0.13 166)", chart: "oklch(0.76 0.13 166)" } },
  { name: "persimmon", title: "Persimmon", light: { brand: "oklch(0.51 0.165 36)", chart: "oklch(0.66 0.185 40)" }, dark: { brand: "oklch(0.75 0.15 45)", chart: "oklch(0.75 0.15 45)" } },
  { name: "plum", title: "Plum", light: { brand: "oklch(0.49 0.18 328)", chart: "oklch(0.6 0.2 328)" }, dark: { brand: "oklch(0.76 0.14 328)", chart: "oklch(0.76 0.14 328)" } },
  { name: "graphite", title: "Graphite", light: { brand: "oklch(0.36 0.012 264)", chart: "oklch(0.48 0.016 264)" }, dark: { brand: "oklch(0.87 0.006 264)", chart: "oklch(0.8 0.008 264)" } },
];

export const presetVars = (tone: { brand: string; chart: string }) => ({ brand: tone.brand, control: tone.brand, "control-foreground": "var(--brand-foreground)", ring: tone.brand, "sidebar-ring": tone.brand, "chart-1": tone.chart });
