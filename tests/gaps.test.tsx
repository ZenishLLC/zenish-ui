import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ExpandingSearch } from "@/components/ui/expanding-search";
import { RangeHistogram } from "@/components/ui/range-histogram";
import { Terminal } from "@/components/ui/terminal";
import { TreeTable } from "@/components/ui/tree-table";
import { UserMenu } from "@/components/ui/user-menu";

describe("gap fillers", () => {
  it("opens tree rows and closes them again", async () => {
    render(<TreeTable rows={[{ id: "a", name: "Building", children: [{ id: "b", name: "Timber" }] }]} columns={[{ id: "n", header: "Item", cell: (row) => row.name }]} getLabel={(row) => row.name} />);
    await userEvent.click(screen.getByRole("button", { name: "Open Building" }));
    expect(screen.getByText("Timber")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Close Building" }));
    expect(screen.queryByText("Timber")).toBeNull();
  });
  it("clears the search first, then folds and returns focus", async () => {
    const onValueChange = vi.fn();
    render(<ExpandingSearch onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Open search" }));
    await userEvent.keyboard("soup{Escape}");
    expect(onValueChange).toHaveBeenLastCalledWith("");
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Open search" })).toHaveFocus();
  });
  it("counts what falls inside the range", () => {
    const view = render(<RangeHistogram label="Price" counts={[1, 10, 100]} min={0} max={30} value={[10, 30]} noun="homes" />);
    expect(screen.getByRole("status")).toHaveTextContent("110 homes");
    view.rerender(<RangeHistogram label="Price" counts={[1, 10, 100]} min={0} max={30} value={[0, 20]} noun="homes" />);
    expect(screen.getByRole("status")).toHaveTextContent("11 homes");
  });
  it("gives screen readers the whole session at once", () => {
    const { container } = render(<Terminal lines={[{ command: "ls" }, { output: "notes.md" }]} />);
    expect(container.querySelector(".sr-only")).toHaveTextContent("$ ls notes.md");
  });
  it("opens the account menu and runs an item", async () => {
    const onSelect = vi.fn();
    render(<UserMenu name="Ada" email="ada@example.com" items={[[{ label: "Sign out", onSelect }]]} />);
    await userEvent.click(screen.getByRole("button", { name: /Ada/ }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Sign out" }));
    expect(onSelect).toHaveBeenCalledOnce();
  });
});
