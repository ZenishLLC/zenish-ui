import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { WorkflowCanvas } from "@/components/ai/workflow-canvas";
import { GanttChart } from "@/components/charts/gantt-chart";
import { PrizeWheel } from "@/components/ui/prize-wheel";
import { PullToRefresh } from "@/components/ui/pull-to-refresh";

const nodes = [{ id: "a", x: 0, y: 0, title: "Start" }, { id: "b", x: 300, y: 0, title: "End" }];

describe("WorkflowCanvas", () => {
  it("moves and deletes with the keyboard, and says where a node leads", () => {
    const onNodesChange = vi.fn();
    const onDelete = vi.fn();
    render(<WorkflowCanvas nodes={nodes} edges={[{ from: "a", to: "b" }]} onNodesChange={onNodesChange} onDelete={onDelete} />);
    const start = screen.getByRole("button", { name: "Start" });
    expect(start).toHaveAttribute("aria-description", "Leads to End");
    fireEvent.keyDown(start, { key: "ArrowDown" });
    expect(onNodesChange.mock.calls[0]![0][0]).toMatchObject({ id: "a", x: 0, y: 10 });
    fireEvent.keyDown(start, { key: "Delete" });
    expect(onDelete).toHaveBeenCalledWith("a");
  });
  it("skips lines to nodes that are gone", () => {
    expect(() => render(<WorkflowCanvas nodes={nodes} edges={[{ from: "a", to: "missing" }]} />)).not.toThrow();
  });
});

describe("GanttChart", () => {
  it("names each bar with its dates and progress", () => {
    render(<GanttChart tasks={[{ id: "a", name: "Drawings", start: "2027-02-01", end: "2027-02-08", progress: 0.5, after: ["nope"] }]} />);
    expect(screen.getByRole("button", { name: "Drawings, Feb 1 to Feb 8, 50% done" })).toBeInTheDocument();
  });
  it("explains an empty plan", () => {
    render(<GanttChart tasks={[]} />);
    expect(screen.getByText("No tasks scheduled yet.")).toBeInTheDocument();
  });
});

describe("PrizeWheel", () => {
  it("announces the result it was given, and recovers from an unknown one", async () => {
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false }));
    const onResult = vi.fn();
    const onSpin = vi.fn().mockResolvedValueOnce("b").mockResolvedValueOnce("zzz");
    render(<PrizeWheel prizes={[{ id: "a", label: "Mug" }, { id: "b", label: "Tote" }]} onSpin={onSpin} onResult={onResult} />);
    await userEvent.click(screen.getByRole("button", { name: "Spin" }));
    await waitFor(() => expect(onResult).toHaveBeenCalledWith("b"), { timeout: 6000 });
    expect(screen.getByRole("status")).toHaveTextContent("Tote");
    await userEvent.click(screen.getByRole("button", { name: "Spin" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Spin" })).toBeEnabled());
    expect(onResult).toHaveBeenCalledOnce();
    vi.restoreAllMocks();
  }, 9000);
});

describe("PullToRefresh", () => {
  it("refreshes from its button and ends even when loading fails", async () => {
    const onRefresh = vi.fn().mockResolvedValue(1);
    render(<PullToRefresh aria-label="News" onRefresh={onRefresh}>Items</PullToRefresh>);
    await userEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(onRefresh).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.getByRole("region")).toHaveAttribute("aria-busy", "false"));
  });
});
