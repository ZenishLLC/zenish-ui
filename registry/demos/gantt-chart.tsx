"use client";

import { GanttChart } from "@/components/charts/gantt-chart";

export default function GanttChartDemo() {
  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-10">
    <GanttChart
      label="Kitchen renovation"
      today="2027-02-19"
      dayWidth={22}
      tasks={[
        { id: "plan", name: "Drawings", owner: "Mara Lindholm", start: "2027-02-01", end: "2027-02-08", progress: 1 },
        { id: "permit", name: "Permit", owner: "Jonas Weber", start: "2027-02-09", end: "2027-02-16", progress: 1, after: ["plan"] },
        { id: "demo", name: "Demolition", owner: "Tomás Vega", start: "2027-02-17", end: "2027-02-20", progress: 0.6, color: "var(--chart-3)", after: ["permit"] },
        { id: "pipes", name: "Plumbing", owner: "Priya Raman", start: "2027-02-21", end: "2027-02-26", progress: 0, color: "var(--chart-2)", after: ["demo"] },
        { id: "wires", name: "Wiring", owner: "Lee Chen", start: "2027-02-21", end: "2027-02-24", progress: 0, color: "var(--chart-2)", after: ["demo"] },
        { id: "fit", name: "Cabinets", owner: "Ada Okafor", start: "2027-02-27", end: "2027-03-06", progress: 0, after: ["pipes", "wires"] },
      ]}
    />
    </div>
  );
}
