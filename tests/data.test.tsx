import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DataTable } from "@/components/ui/data-table";
import { ImageCompare } from "@/components/ui/image-compare";
import { Sidebar, SidebarContent, SidebarItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { SortableList } from "@/components/ui/sortable-list";
import { TreeView } from "@/components/ui/tree-view";

const rows = [
  { id: "a", name: "Item 10", total: 5 },
  { id: "b", name: "Item 9", total: 50 },
  { id: "c", name: "Item 1", total: 20 },
];
const columns = [
  { id: "name", header: "Name", sort: (r: (typeof rows)[0]) => r.name, cell: (r: (typeof rows)[0]) => r.name },
  { id: "total", header: "Total", numeric: true, sort: (r: (typeof rows)[0]) => r.total, cell: (r: (typeof rows)[0]) => r.total },
];
const firstColumn = () => screen.getAllByRole("row").slice(1).map((row) => within(row).getAllByRole("cell")[0]!.textContent);

describe("DataTable", () => {
  it("sorts text with numbers the way people read it, then reverses, then resets", async () => {
    render(<DataTable rows={rows} columns={columns} getId={(r) => r.id} />);
    const sort = screen.getByRole("button", { name: "Name" });
    await userEvent.click(sort);
    expect(firstColumn()).toEqual(["Item 1", "Item 9", "Item 10"]);
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute("aria-sort", "ascending");
    await userEvent.click(sort);
    expect(firstColumn()).toEqual(["Item 10", "Item 9", "Item 1"]);
    await userEvent.click(sort);
    expect(firstColumn()).toEqual(["Item 10", "Item 9", "Item 1"]);
  });
  it("keeps selection across pages and only toggles the visible page", async () => {
    const onSelectionChange = vi.fn();
    render(<DataTable rows={rows} columns={columns} getId={(r) => r.id} pageSize={2} onSelectionChange={onSelectionChange} />);
    await userEvent.click(screen.getByLabelText("Select all on this page"));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["a", "b"]);
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    await userEvent.click(screen.getByLabelText("Select c"));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["a", "b", "c"]);
  });
  it("returns to page one when searching and explains an empty result", async () => {
    render(<DataTable rows={rows} columns={columns} getId={(r) => r.id} pageSize={2} searchText={(r) => r.name} />);
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    await userEvent.type(screen.getByRole("searchbox"), "item 10");
    expect(firstColumn()).toEqual(["Item 10"]);
    await userEvent.type(screen.getByRole("searchbox"), " nope");
    expect(screen.getByText(/Nothing matches/)).toBeInTheDocument();
  });
});

describe("TreeView", () => {
  it("opens, enters, leaves and closes with arrow keys", async () => {
    render(<TreeView aria-label="Files" nodes={[{ id: "src", label: "src", children: [{ id: "app", label: "app.tsx" }] }, { id: "readme", label: "README" }]} />);
    screen.getByRole("treeitem", { name: /src/ }).focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("treeitem", { name: /app/ })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(screen.queryByRole("treeitem", { name: /app/ })).toBeNull();
    await userEvent.keyboard("r");
    expect(screen.getByRole("treeitem", { name: /README/ })).toHaveFocus();
  });
});

describe("SortableList", () => {
  it("moves rows with the arrow keys and says so", () => {
    const onReorder = vi.fn();
    render(<SortableList items={["One", "Two", "Three"]} getId={(x) => x} getLabel={(x) => x} onReorder={onReorder}>{(x) => x}</SortableList>);
    fireEvent.keyDown(screen.getByRole("button", { name: "Reorder One" }), { key: "ArrowDown" });
    expect(onReorder).toHaveBeenCalledWith(["Two", "One", "Three"]);
    expect(screen.getByRole("status")).toHaveTextContent("One moved to position 2 of 3");
    onReorder.mockClear();
    fireEvent.keyDown(screen.getByRole("button", { name: "Reorder One" }), { key: "ArrowUp" });
    expect(onReorder).not.toHaveBeenCalled();
  });
});

describe("ImageCompare", () => {
  it("moves with the keyboard and stops at the ends", () => {
    render(<ImageCompare before={<i />} after={<i />} defaultValue={4} />);
    const handle = screen.getByRole("slider");
    fireEvent.keyDown(handle, { key: "ArrowLeft", shiftKey: true });
    expect(handle).toHaveAttribute("aria-valuenow", "0");
    fireEvent.keyDown(handle, { key: "End" });
    expect(handle).toHaveAttribute("aria-valuenow", "100");
  });
});

describe("Sidebar", () => {
  it("keeps link names when collapsed and toggles from the keyboard", async () => {
    render(<SidebarProvider><Sidebar><SidebarContent><SidebarItem icon={<i />} href="/inbox">Inbox</SidebarItem></SidebarContent></Sidebar><SidebarTrigger /></SidebarProvider>);
    await userEvent.keyboard("{Control>}b{/Control}");
    expect(screen.getByRole("button", { name: "Open sidebar" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Inbox" })).toHaveAttribute("href", "/inbox");
  });
});
