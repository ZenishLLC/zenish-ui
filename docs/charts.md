---
title: Charts
description: Shape your data once and use it with any chart.
section: Build
order: 7
---

Charts are drawn as SVG and take plain arrays. The common ones share the same props, so moving from a line to bars means changing the component and nothing else.

[Area chart](https://zenishllc.github.io/zenish-ui/components/area-chart/ "demo")

## Data

Give a chart one object per row. `index` names the field along the axis, and `series` lists what to draw.

```tsx
import { BarChart } from "@/components/charts/bar-chart";

const signups = [
  { month: "Jan", web: 420, mobile: 310 },
  { month: "Feb", web: 510, mobile: 365 },
  { month: "Mar", web: 480, mobile: 440 },
];

export function Signups() {
  return (
    <BarChart
      data={signups}
      index="month"
      series={[
        { key: "web", label: "Web" },
        { key: "mobile", label: "Mobile" },
      ]}
      format="compact"
      height={240}
      label="Signups by month"
    />
  );
}
```

`label` is what a screen reader says for the chart, so describe what it shows.

## Number formats

`format` takes `number`, `compact`, `currency` or `percent`. For anything else, pass a function:

```tsx
import { LineChart } from "@/components/charts/line-chart";

const days = [
  { day: "Mon", p95: 142 },
  { day: "Tue", p95: 138 },
  { day: "Wed", p95: 156 },
];

export function Latency() {
  return <LineChart data={days} index="day" series={[{ key: "p95", label: "P95" }]} format={(value) => `${Math.round(value)} ms`} label="Latency by day" />;
}
```

## Colors

Series take `chart-1` to `chart-5` in order. Set `color` on a series to choose your own, and prefer a token so it adapts to dark mode: `color: "var(--chart-4)"`.

## Loading and empty

Pass `loading` while data is on its way. The placeholder keeps the size of the chart. With no rows, the chart shows `emptyMessage` instead of blank axes.

## Picking a chart

| To show | Use |
| --- | --- |
| Change over time | [Line](https://zenishllc.github.io/zenish-ui/components/line-chart/) or [area](https://zenishllc.github.io/zenish-ui/components/area-chart/) |
| A comparison between groups | [Bar](https://zenishllc.github.io/zenish-ui/components/bar-chart/) |
| Parts of a whole | [Donut](https://zenishllc.github.io/zenish-ui/components/donut-chart/) or [split bar](https://zenishllc.github.io/zenish-ui/components/split-bar/) |
| A trend inside a table or card | [Sparkline](https://zenishllc.github.io/zenish-ui/components/sparkline/) |
| Where things go between steps | [Sankey](https://zenishllc.github.io/zenish-ui/components/sankey-chart/) or [funnel](https://zenishllc.github.io/zenish-ui/components/funnel-chart/) |
