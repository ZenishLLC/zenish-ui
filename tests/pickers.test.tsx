import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { clock } from "@/components/ui/audio-player";
import { ColorPicker, hexToHsv, hsvToHex } from "@/components/ui/color-picker";
import { Countdown } from "@/components/ui/countdown";
import { EmojiPicker } from "@/components/ui/emoji-picker";
import { FilterChips } from "@/components/ui/filter-chips";
import { JsonViewer } from "@/components/ui/json-viewer";
import { formatPhone, PhoneInput } from "@/components/ui/phone-input";
import { Resizable } from "@/components/ui/resizable";
import { strokePath } from "@/components/ui/signature-pad";
import { SwipeDeck } from "@/components/ui/swipe-deck";
import { WheelPicker } from "@/components/ui/wheel-picker";

afterEach(() => vi.useRealTimers());

describe("ColorPicker", () => {
  it("round-trips every kind of color", () => {
    for (const hex of ["#000000", "#ffffff", "#808080", "#ff0000", "#00ff00", "#0000ff", "#2f7bd9", "#f2a33a", "#8a63d2"]) expect(hsvToHex(hexToHsv(hex)!)).toBe(hex);
    expect(hsvToHex(hexToHsv("abc")!)).toBe("#aabbcc");
    expect(hexToHsv("#12345")).toBeNull();
  });
  it("keeps the hue when brightness reaches black", () => {
    const onValueChange = vi.fn();
    render(<ColorPicker defaultValue="#0000ff" onValueChange={onValueChange} />);
    const area = screen.getByRole("slider", { name: "Saturation and brightness" });
    for (let i = 0; i < 10; i++) fireEvent.keyDown(area, { key: "ArrowDown", shiftKey: true });
    expect(onValueChange).toHaveBeenLastCalledWith("#000000");
    for (let i = 0; i < 10; i++) fireEvent.keyDown(area, { key: "ArrowUp", shiftKey: true });
    expect(onValueChange).toHaveBeenLastCalledWith("#0000ff");
  });
  it("restores the last good color after a bad hex", async () => {
    render(<ColorPicker defaultValue="#2f7bd9" />);
    const field = screen.getByLabelText("Hex value");
    await userEvent.clear(field);
    await userEvent.type(field, "nope");
    await userEvent.tab();
    expect(field).toHaveValue("#2f7bd9");
  });
});

describe("PhoneInput", () => {
  it("formats, reports E.164 and deletes through punctuation", async () => {
    const onValueChange = vi.fn();
    render(<PhoneInput aria-label="Phone" onValueChange={onValueChange} />);
    const field = screen.getByLabelText("Phone");
    await userEvent.type(field, "4155550132");
    expect(field).toHaveValue("(415) 555-0132");
    expect(onValueChange).toHaveBeenLastCalledWith("+14155550132");
    await userEvent.type(field, "{Backspace}{Backspace}{Backspace}{Backspace}{Backspace}");
    expect(field).toHaveValue("(415) 55");
  });
  it("switches country for a pasted number", async () => {
    const onValueChange = vi.fn();
    render(<PhoneInput aria-label="Phone" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByLabelText("Phone"));
    await userEvent.paste("+254 712 345678");
    expect(onValueChange).toHaveBeenLastCalledWith("+254712345678");
    expect(screen.getByRole("combobox", { name: /Kenya/ })).toBeInTheDocument();
  });
  it("keeps digits past the mask", () => expect(formatPhone("1234567", "## ##")).toBe("12 34567"));
});

describe("EmojiPicker", () => {
  it("searches by name and picks", async () => {
    const onPick = vi.fn();
    render(<EmojiPicker onPick={onPick} />);
    await userEvent.type(screen.getByRole("searchbox"), "rocket{ArrowDown}{Enter}");
    expect(onPick).toHaveBeenCalledWith("🚀", "rocket ship launch");
  });
});

describe("WheelPicker", () => {
  it("steps with the keyboard and stops at the ends", () => {
    const onValueChange = vi.fn();
    render(<WheelPicker aria-label="Size" options={["S", "M", "L"].map((value) => ({ value, label: value }))} defaultValue="M" onValueChange={onValueChange} />);
    const wheel = screen.getByRole("spinbutton");
    fireEvent.keyDown(wheel, { key: "End" });
    fireEvent.keyDown(wheel, { key: "ArrowDown" });
    expect(onValueChange.mock.calls).toEqual([["L"]]);
    expect(wheel).toHaveAttribute("aria-valuetext", "L");
  });
});

describe("Resizable", () => {
  it("respects its limits and resets with Enter", () => {
    render(<Resizable start="a" end="b" defaultSize={40} min={30} max={60} />);
    const handle = screen.getByRole("separator");
    fireEvent.keyDown(handle, { key: "ArrowLeft", shiftKey: true });
    fireEvent.keyDown(handle, { key: "ArrowLeft", shiftKey: true });
    expect(handle).toHaveAttribute("aria-valuenow", "30");
    fireEvent.keyDown(handle, { key: "Enter" });
    expect(handle).toHaveAttribute("aria-valuenow", "40");
  });
});

describe("FilterChips", () => {
  it("adds and removes values", async () => {
    const onValueChange = vi.fn();
    render(<FilterChips aria-label="Filters" defaultValue={["a"]} options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "B" }));
    await userEvent.click(screen.getByRole("button", { name: "A" }));
    expect(onValueChange.mock.calls).toEqual([[["a", "b"]], [["b"]]]);
  });
});

describe("SwipeDeck", () => {
  it("decides with buttons and brings a card back", async () => {
    const onDecide = vi.fn();
    render(<SwipeDeck items={["One", "Two"]} getId={(x) => x} getLabel={(x) => x} onDecide={onDecide}>{(x) => <p>{x} card</p>}</SwipeDeck>);
    await userEvent.click(screen.getByRole("button", { name: "Keep" }));
    expect(onDecide).toHaveBeenCalledWith("One", true);
    expect(screen.getByRole("status")).toHaveTextContent("Two");
    await userEvent.click(screen.getByRole("button", { name: "Bring back the last card" }));
    expect(screen.getByRole("status")).toHaveTextContent("One");
  });
});

describe("Countdown", () => {
  it("ends once and says so", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-01T00:00:00Z"));
    const onEnd = vi.fn();
    render(<Countdown to="2027-01-01T00:00:02Z" onEnd={onEnd} endLabel="Doors are open" />);
    act(() => void vi.advanceTimersByTime(5000));
    expect(screen.getByRole("status")).toHaveTextContent("Doors are open");
    expect(onEnd).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("small helpers", () => {
  it("formats clocks and strokes", () => {
    expect([clock(65), clock(3725), clock(NaN), clock(-4)]).toEqual(["1:05", "1:02:05", "0:00", "0:00"]);
    expect(strokePath([])).toBe("");
    expect(strokePath([{ x: 1, y: 2 }])).toBe("M1 2h.1");
  });
  it("folds and opens JSON", async () => {
    render(<JsonViewer depth={0} data={{ user: { name: "Ada" } }} />);
    expect(screen.queryByText(/user/)).toBeNull();
    await userEvent.click(screen.getByRole("button", { expanded: false }));
    expect(screen.getByText(/user/)).toBeInTheDocument();
  });
});
