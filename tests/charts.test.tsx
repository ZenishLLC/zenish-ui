import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ActivityRings } from "@/components/charts/activity-rings";
import { AreaChart } from "@/components/charts/area-chart";
import { BarChart } from "@/components/charts/bar-chart";
import { BarList } from "@/components/charts/bar-list";
import { Beeswarm } from "@/components/charts/beeswarm";
import { BrushChart } from "@/components/charts/brush-chart";
import { BumpChart } from "@/components/charts/bump-chart";
import { CalendarHeatmap } from "@/components/charts/calendar-heatmap";
import { CandlestickChart } from "@/components/charts/candlestick-chart";
import { ChordDiagram } from "@/components/charts/chord-diagram";
import { CohortChart } from "@/components/charts/cohort-chart";
import { ComposedChart } from "@/components/charts/composed-chart";
import { ConnectedScatter } from "@/components/charts/connected-scatter";
import { DitherChart } from "@/components/charts/dither-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { DotGlobe } from "@/components/charts/dot-globe";
import { DotHistogram } from "@/components/charts/dot-histogram";
import { DotMap } from "@/components/charts/dot-map";
import { FunnelChart } from "@/components/charts/funnel-chart";
import { Gauge } from "@/components/charts/gauge";
import { HeatmapChart } from "@/components/charts/heatmap-chart";
import { HorizonChart } from "@/components/charts/horizon-chart";
import { IsometricBarChart } from "@/components/charts/isometric-bar-chart";
import { LineChart } from "@/components/charts/line-chart";
import { NetworkGraph } from "@/components/charts/network-graph";
import { OrderBook } from "@/components/charts/order-book";
import { RaceBarChart } from "@/components/charts/race-bar-chart";
import { RadarChart } from "@/components/charts/radar-chart";
import { RadialChart } from "@/components/charts/radial-chart";
import { RangeAreaChart } from "@/components/charts/range-area-chart";
import { RealtimeChart } from "@/components/charts/realtime-chart";
import { RidgelineChart } from "@/components/charts/ridgeline-chart";
import { SankeyChart } from "@/components/charts/sankey-chart";
import { ScatterChart } from "@/components/charts/scatter-chart";
import { SlopeChart } from "@/components/charts/slope-chart";
import { SmallMultiples } from "@/components/charts/small-multiples";
import { Sparkline } from "@/components/charts/sparkline";
import { SplitBar } from "@/components/charts/split-bar";
import { Streamgraph } from "@/components/charts/streamgraph";
import { Sunburst } from "@/components/charts/sunburst";
import { Treemap } from "@/components/charts/treemap";
import { UptimeBars } from "@/components/charts/uptime-bars";
import { VolumeProfile } from "@/components/charts/volume-profile";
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
    expect(thinTickIndices(12, 4)).toEqual([3, 7, 11]);
    expect(thinTickIndices(6, 5)).toEqual([1, 3, 5]);
    expect(thinTickIndices(3, 5)).toEqual([0, 1, 2]);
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

  it("renders rank, time, finance and distinctive charts cleanly with keyboard and edge cases", () => {
    const { container } = render(
      <div>
        <SlopeChart label="Slope" startLabel="Before" endLabel="After" data={[{ id: "a", label: "Alpha", start: 10, end: 25 }]} />
        <BumpChart label="Bump" index="q" series={[{ key: "a", label: "A" }]} data={[{ q: "Q1", a: 1 }, { q: "Q2", a: 1 }]} />
        <RaceBarChart label="Race" entities={[{ key: "a", label: "A" }]} frames={[{ period: "2025", values: { a: 10 } }, { period: "2026", values: { a: 20 } }]} />
        <Streamgraph label="Stream" index="m" series={[{ key: "a", label: "A" }]} data={[{ m: "Jan", a: 10 }, { m: "Feb", a: 15 }]} />
        <HorizonChart label="Horizon" data={[{ id: "a", label: "A", values: [-5, 0, 12] }]} />
        <ConnectedScatter label="Traj" xLabel="X" yLabel="Y" data={[{ period: "P1", x: 1, y: 2 }, { period: "P2", x: 3, y: 4 }]} />
        <SmallMultiples label="Multi" data={[{ id: "a", label: "A", values: [4, 8, 6] }]} />
        <CohortChart label="Cohort" data={[{ cohort: "W1", size: 100, retention: [100, 60] }]} />
        <BrushChart label="Brush" index="d" series={[{ key: "v", label: "V" }]} data={[{ d: "1", v: 10 }, { d: "2", v: 20 }, { d: "3", v: 15 }]} />
        <RealtimeChart label="Live" initialData={[10, 12, 11]} defaultPaused />
        <UptimeBars label="Uptime" data={[{ date: "D1", status: "operational", uptime: 100 }]} />
        <ActivityRings label="Rings" data={[{ key: "a", label: "Ship", value: 12, goal: 10 }]} />
        <RangeAreaChart label="Fan" data={[{ period: "M1", actual: 10, median: 10, low: 8, high: 12 }, { period: "M2", median: 14, low: 10, high: 18 }]} />
        <CandlestickChart label="OHLC" data={[{ period: "09:30", open: 10, high: 12, low: 9, close: 11 }]} />
        <OrderBook label="Book" bids={[{ price: 99, size: 10 }]} asks={[{ price: 101, size: 12 }]} />
        <VolumeProfile label="Vol" data={[{ price: 100, buy: 50, sell: 30 }]} />
        <IsometricBarChart label="Iso" data={[{ id: "a", label: "Q1", value: 40 }]} />
        <DitherChart label="Dither" data={[{ label: "Mon", value: 50 }]} />
        <DotGlobe label="Globe" markers={[{ id: "nyc", label: "NYC", lon: -74, lat: 40.7 }]} autoRotate={false} />
        <NetworkGraph label="Net" nodes={[{ id: "a", label: "A" }, { id: "b", label: "B" }]} edges={[{ source: "a", target: "b" }]} />
        <DotMap label="Map" markers={[{ id: "fra", label: "Frankfurt", lon: 8.6, lat: 50.1, value: 400 }]} />
      </div>,
    );

    const mapSvg = screen.getByRole("img", { name: "Map" });
    fireEvent.focus(mapSvg);
    expect(container.innerHTML).toContain("Frankfurt");
    expect(container.innerHTML).not.toContain("NaN");
  });
});
