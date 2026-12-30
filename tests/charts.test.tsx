import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AreaChart } from "@/components/charts/area-chart";
import { BarChart } from "@/components/charts/bar-chart";
import { BarList } from "@/components/charts/bar-list";
import { Beeswarm } from "@/components/charts/beeswarm";
import { CalendarHeatmap } from "@/components/charts/calendar-heatmap";
import { ChordDiagram } from "@/components/charts/chord-diagram";
import { ComposedChart } from "@/components/charts/composed-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { DotHistogram } from "@/components/charts/dot-histogram";
import { FunnelChart } from "@/components/charts/funnel-chart";
import { Gauge } from "@/components/charts/gauge";
import { HeatmapChart } from "@/components/charts/heatmap-chart";
import { LineChart } from "@/components/charts/line-chart";
import { RadarChart } from "@/components/charts/radar-chart";
import { RadialChart } from "@/components/charts/radial-chart";
import { RidgelineChart } from "@/components/charts/ridgeline-chart";
import { SankeyChart } from "@/components/charts/sankey-chart";
import { ScatterChart } from "@/components/charts/scatter-chart";
import { Sparkline } from "@/components/charts/sparkline";
import { SplitBar } from "@/components/charts/split-bar";
import { Sunburst } from "@/components/charts/sunburst";
import { Treemap } from "@/components/charts/treemap";
import { WaffleChart } from "@/components/charts/waffle-chart";
import { WaterfallChart } from "@/components/charts/waterfall-chart";
import {
  buildLinearYScale,
  computeNumericDomain,
  computeStackedDomain,
  findNearestIndex,
} from "@/lib/chart-scales";
import { formatChartValue, thinTickIndices } from "@/lib/chart-utils";

describe("chart-scales & chart-utils", () => {
  it("computes safe domains for empty, all-zero, single-point and negative data", () => {
    expect(computeNumericDomain([])).toEqual([0, 1]);
    expect(computeNumericDomain([0, 0, 0])).toEqual([0, 1]);

    const single = computeNumericDomain([42], { zeroBaseline: true });
    expect(single[0]).toBe(0);
    expect(single[1]).toBeGreaterThan(42);

    const allNeg = computeNumericDomain([-20, -5], { zeroBaseline: true });
    expect(allNeg[0]).toBeLessThan(-20);
    expect(allNeg[1]).toBe(0);

    const mixed = computeNumericDomain([-15, 30], { zeroBaseline: true });
    expect(mixed[0]).toBeLessThan(-15);
    expect(mixed[1]).toBeGreaterThan(30);
  });

  it("computes stacked and percent domains accurately", () => {
    const rows = [
      { m: "Jan", a: 20, b: 30 },
      { m: "Feb", a: -10, b: 40 },
    ];
    expect(computeStackedDomain(rows, ["a", "b"], { percent: true })).toEqual([0, 100]);
    const stacked = computeStackedDomain(rows, ["a", "b"]);
    expect(stacked[0]).toBeLessThan(-10);
    expect(stacked[1]).toBeGreaterThan(50);
    expect(computeStackedDomain([], ["a"])).toEqual([0, 1]);
  });

  it("maps pointer offsets cleanly to nearest datum indices", () => {
    expect(findNearestIndex(0, 200, 0)).toBeNull();
    expect(findNearestIndex(50, 200, 1)).toBe(0);
    expect(findNearestIndex(0, 200, 5)).toBe(0);
    expect(findNearestIndex(100, 200, 5)).toBe(2);
    expect(findNearestIndex(220, 200, 5)).toBe(4);
  });

  it("formats values and thins tick indices deterministically", () => {
    expect(formatChartValue(12500, "compact")).toBe("12.5K");
    expect(formatChartValue(42000, "currency")).toBe("$42K");
    expect(formatChartValue(33.333, "percent")).toBe("33.3%");
    expect(thinTickIndices(12, 4)).toEqual([0, 4, 8, 11]);
    const y = buildLinearYScale([0, 100], 200);
    expect(y(0)).toBe(200);
    expect(y(100)).toBe(0);
  });
});

describe("keyboard inspection, tooltips and edge data", () => {
  const sample = [
    { day: "Mon", value: 120 },
    { day: "Tue", value: 180 },
    { day: "Wed", value: 150 },
  ];

  it("supports keyboard arrow inspection and live region updates on LineChart", () => {
    const { container } = render(
      <LineChart
        data={sample}
        series={[{ key: "value", label: "Requests" }]}
        index="day"
        label="Daily requests"
      />,
    );

    const svg = screen.getByRole("img", { name: "Daily requests" });
    fireEvent.focus(svg);
    const live = container.querySelector('[aria-live="polite"]');
    expect(live).toHaveTextContent("Mon: Requests 120");
    expect(container.querySelector('[data-slot="chart-tooltip"]')).toBeInTheDocument();

    fireEvent.keyDown(svg, { key: "ArrowRight" });
    expect(live).toHaveTextContent("Tue: Requests 180");

    fireEvent.keyDown(svg, { key: "End" });
    expect(live).toHaveTextContent("Wed: Requests 150");

    fireEvent.keyDown(svg, { key: "Escape" });
    expect(container.querySelector('[data-slot="chart-tooltip"]')).not.toBeInTheDocument();
  });

  it("renders loading and empty states preserving height", () => {
    const { rerender } = render(
      <AreaChart data={sample} series={[{ key: "value", label: "Rev" }]} index="day" height={240} loading label="Revenue" />,
    );
    expect(screen.getByRole("status", { name: "Loading Revenue" })).toBeInTheDocument();

    rerender(
      <AreaChart data={[]} series={[{ key: "value", label: "Rev" }]} index="day" height={240} emptyMessage="Nothing recorded" label="Revenue" />,
    );
    expect(screen.getByText("Nothing recorded")).toBeInTheDocument();
  });

  it("handles single-point, all-zero and negative datasets without NaN or errors", () => {
    const edgeSets = [
      [{ k: "Only", a: 50, b: 25 }],
      [
        { k: "A", a: 0, b: 0 },
        { k: "B", a: 0, b: 0 },
      ],
      [
        { k: "Q1", a: -40, b: -15 },
        { k: "Q2", a: 25, b: -10 },
        { k: "Q3", a: -5, b: 30 },
      ],
    ];

    for (const data of edgeSets) {
      const { container, unmount } = render(
        <div>
          <AreaChart data={data} series={[{ key: "a", label: "A" }, { key: "b", label: "B" }]} index="k" stacked />
          <BarChart data={data} series={[{ key: "a", label: "A" }, { key: "b", label: "B" }]} index="k" />
          <ComposedChart
            data={data}
            series={[
              { key: "a", label: "A", type: "bar" },
              { key: "b", label: "B", type: "line" },
            ]}
            index="k"
          />
        </div>,
      );
      expect(container.innerHTML).not.toContain("NaN");
      unmount();
    }
  });

  it("renders DonutChart, RadialChart, RadarChart and ScatterChart with keyboard inspection", () => {
    const { container } = render(
      <div>
        <DonutChart
          label="Mix"
          data={[
            { key: "a", label: "API", value: 60 },
            { key: "b", label: "Web", value: 40 },
          ]}
        />
        <RadialChart
          label="Goals"
          data={[
            { key: "a", label: "Uptime", value: 99 },
            { key: "b", label: "Cache", value: 82 },
          ]}
        />
        <RadarChart
          label="Profile"
          index="axis"
          series={[{ key: "v", label: "Score" }]}
          data={[
            { axis: "Speed", v: 80 },
            { axis: "Safety", v: 90 },
            { axis: "Cost", v: 70 },
          ]}
        />
        <ScatterChart
          label="Perf"
          data={[
            { id: "1", label: "svc-a", x: 10, y: 80, size: 100 },
            { id: "2", label: "svc-b", x: 40, y: 60, size: 300 },
          ]}
        />
      </div>,
    );

    const donutSvg = screen.getByRole("img", { name: "Mix" });
    fireEvent.focus(donutSvg);
    fireEvent.keyDown(donutSvg, { key: "ArrowRight" });
    expect(container.innerHTML).toContain("Web");
    expect(container.innerHTML).not.toContain("NaN");
  });

  it("renders part-to-whole and distribution charts cleanly with edge inputs", () => {
    const { container } = render(
      <div>
        <Sparkline data={[10, 20, 15]} label="Trend" />
        <Sparkline data={[]} label="Empty spark" />
        <Gauge value={64} target={80} label="Load" />
        <SankeyChart
          label="Flow"
          nodes={[{ id: "a", label: "A" }, { id: "b", label: "B" }]}
          links={[{ source: "a", target: "b", value: 100 }]}
        />
        <Treemap label="Tree" data={[{ id: "x", label: "One", value: 50 }]} />
        <Sunburst label="Sun" data={[{ id: "r", label: "Root", value: 100 }]} />
        <FunnelChart label="Funnel" data={[{ id: "s1", label: "Visit", value: 100 }, { id: "s2", label: "Paid", value: 25 }]} />
        <WaffleChart label="Waffle" data={[{ key: "a", label: "Done", value: 70 }, { key: "b", label: "Left", value: 30 }]} />
        <WaterfallChart label="Bridge" data={[{ id: "s", label: "Start", value: 100 }, { id: "d", label: "Drop", value: -40 }, { id: "e", label: "End", value: 0, total: true }]} />
        <ChordDiagram label="Chord" groups={[{ id: "a", label: "A" }, { id: "b", label: "B" }]} matrix={[[0, 10], [5, 0]]} />
        <SplitBar label="Split" data={[{ key: "a", label: "A", value: 60 }, { key: "b", label: "B", value: 40 }]} />
        <BarList label="Ranked" data={[{ key: "a", label: "Alpha", value: 80 }]} />
        <HeatmapChart label="Heat" data={[{ row: "R1", col: "C1", value: 0 }]} />
        <CalendarHeatmap label="Cal" data={[{ date: "2026-01-05", value: 4 }]} />
        <DotHistogram label="Dots" data={[{ label: "10", count: 3 }]} />
        <Beeswarm label="Swarm" data={[{ id: "1", label: "P1", value: 42 }]} />
        <RidgelineChart label="Ridge" xLabels={["0", "1", "2"]} data={[{ id: "r", label: "R", values: [0, 5, 0] }]} />
      </div>,
    );

    expect(screen.getByRole("meter", { name: "Load" })).toHaveAttribute("aria-valuenow", "64");
    expect(container.innerHTML).not.toContain("NaN");
  });
});
