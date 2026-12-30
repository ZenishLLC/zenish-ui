import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import jsQR from "jsqr";
import { describe, expect, it, vi } from "vitest";
import { CardStack } from "@/components/ui/card-stack";
import { GooeyMenu } from "@/components/ui/gooey-menu";
import { MentionInput } from "@/components/ui/mention-input";
import { ShortcutRecorder } from "@/components/ui/shortcut-recorder";
import { StatusButton } from "@/components/ui/status-button";
import { SwipeActions } from "@/components/ui/swipe-actions";
import { encodeQr } from "@/lib/qr";

/** Paints the grid as an image and reads it with an unrelated decoder. */
function scan(grid: boolean[][], hide = 0) {
  const quiet = 4;
  const scale = 4;
  const size = (grid.length + quiet * 2) * scale;
  const pixels = new Uint8ClampedArray(size * size * 4).fill(255);
  const middle = (grid.length - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const r = Math.floor(y / scale) - quiet;
      const c = Math.floor(x / scale) - quiet;
      if (!grid[r]?.[c] || (Math.abs(r - middle) < hide && Math.abs(c - middle) < hide)) continue;
      pixels.fill(0, (y * size + x) * 4, (y * size + x) * 4 + 3);
    }
  }
  return jsQR(pixels, size, size)?.data;
}

describe("encodeQr", () => {
  it("can be read back at every size it supports", () => {
    for (const length of [1, 14, 15, 26, 42, 62, 84, 106, 122, 152, 180, 213]) {
      const text = "https://northwind.example/a?b=".repeat(8).slice(0, length);
      expect(scan(encodeQr(text)), `${length} bytes`).toBe(text);
    }
  });
  it("keeps other scripts, and survives a mark in the middle", () => {
    expect(scan(encodeQr("Größe 東京 ✓"))).toBe("Größe 東京 ✓");
    const grid = encodeQr("WIFI:T:WPA;S:Marlow Kitchen;P:oakboard;;");
    expect(scan(grid, grid.length * 0.12)).toBe("WIFI:T:WPA;S:Marlow Kitchen;P:oakboard;;");
  });
  it("refuses text that does not fit", () => expect(() => encodeQr("x".repeat(214))).toThrow(/too long/));
});

describe("StatusButton", () => {
  it("offers another try after a failure and ignores double clicks", async () => {
    const action = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(1);
    render(<StatusButton action={action}>Send</StatusButton>);
    const button = screen.getByRole("button");
    fireEvent.click(button);
    fireEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute("data-state", "failed"));
    expect(action).toHaveBeenCalledOnce();
    fireEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute("data-state", "done"));
  });
});

describe("MentionInput", () => {
  const people = [{ id: "ana", name: "Ana" }, { id: "ana-ruiz", name: "Ana Ruiz" }, { id: "bo", name: "Bo Lind" }];
  it("inserts a person with the keyboard and reports who is mentioned", async () => {
    const onValueChange = vi.fn();
    render(<MentionInput aria-label="Comment" people={people} onValueChange={onValueChange} />);
    const box = screen.getByRole("combobox");
    await userEvent.type(box, "Hi @lin");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("Hi @Bo Lind ", ["bo"]);
  });
  it("tells apart names that start the same, and leaves email addresses alone", async () => {
    const onValueChange = vi.fn();
    render(<MentionInput aria-label="Comment" people={people} onValueChange={onValueChange} />);
    const box = screen.getByRole("combobox");
    fireEvent.change(box, { target: { value: "@Ana Ruiz and @Anabel" } });
    expect(onValueChange).toHaveBeenLastCalledWith("@Ana Ruiz and @Anabel", ["ana-ruiz"]);
    await userEvent.clear(box);
    await userEvent.type(box, "me@an");
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});

describe("ShortcutRecorder", () => {
  it("needs a modifier, refuses taken keys and stores the rest", () => {
    const onValueChange = vi.fn();
    render(<ShortcutRecorder aria-label="Search" onValueChange={onValueChange} validate={(keys) => (keys.join() === "Meta,K" ? "Taken." : undefined)} />);
    const field = screen.getByRole("button");
    const press = (key: string, code: string, init = {}) => fireEvent.keyDown(field, { key, code, ...init });
    fireEvent.click(field);
    press("k", "KeyK");
    expect(screen.getByRole("status")).toHaveTextContent("Add Command, Control or Option.");
    press("k", "KeyK", { metaKey: true });
    expect(screen.getByRole("status")).toHaveTextContent("Taken.");
    press("˚", "KeyK", { altKey: true });
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["Alt", "K"]);
  });
});

describe("menus and piles", () => {
  it("keeps closed gooey actions out of reach, then returns focus", async () => {
    const onSelect = vi.fn();
    render(<GooeyMenu label="Add" items={[{ label: "Note", icon: <i />, onSelect }]} />);
    expect(screen.getByLabelText("Note").closest("[inert]")).not.toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Add" }));
    await userEvent.click(screen.getByLabelText("Note"));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Add" })).toHaveFocus();
  });
  it("picks one card and puts it back", async () => {
    render(<CardStack items={[{ id: "a", content: "A" }, { id: "b", content: "B" }]} />);
    await userEvent.click(screen.getByRole("button", { name: "B" }));
    expect(screen.getByRole("button", { name: "B" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "B" })).toHaveAttribute("aria-pressed", "false");
  });
  it("lets the keyboard reach swipe actions", async () => {
    const onSelect = vi.fn();
    render(<SwipeActions actions={[{ label: "Archive", icon: <i />, onSelect }]}>Row</SwipeActions>);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledOnce();
  });
});
