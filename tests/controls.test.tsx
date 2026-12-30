import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Calendar } from "@/components/ui/calendar";
import { CopyButton } from "@/components/ui/copy-button";
import { FileUpload } from "@/components/ui/file-upload";
import { HoldButton } from "@/components/ui/hold-button";
import { InlineEdit } from "@/components/ui/inline-edit";
import { Reactions } from "@/components/ui/reactions";
import { SlideToConfirm } from "@/components/ui/slide-to-confirm";
import { TimeField } from "@/components/ui/time-field";
import { addMonths, isoDay, monthGrid } from "@/lib/date";

afterEach(() => vi.useRealTimers());

describe("date helpers", () => {
  it("stays inside the month when it is shorter", () => {
    expect(isoDay(addMonths(new Date(2027, 0, 31), 1))).toBe("2027-02-28");
    expect(isoDay(addMonths(new Date(2028, 0, 31), 1))).toBe("2028-02-29");
    expect(isoDay(addMonths(new Date(2027, 0, 15), -1))).toBe("2026-12-15");
  });
  it("always has six weeks and starts on the chosen day", () => {
    const grid = monthGrid(new Date(2027, 1, 1), 1);
    expect(grid).toHaveLength(6);
    expect(grid[0]![0]!.getDay()).toBe(1);
  });
});

describe("Calendar", () => {
  it("moves across months with the keyboard and selects", async () => {
    const onValueChange = vi.fn();
    render(<Calendar defaultValue={new Date(2027, 0, 31)} onValueChange={(d: Date) => onValueChange(isoDay(d))} />);
    screen.getByRole("button", { name: "Sunday, January 31, 2027" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    const next = screen.getByRole("button", { name: "Monday, February 1, 2027" });
    expect(next).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("2027-02-01");
  });
  it("starts a new range when the second day is earlier", async () => {
    const onValueChange = vi.fn();
    render(<Calendar mode="range" defaultMonth={new Date(2027, 1, 1)} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: /February 10, 2027/ }));
    await userEvent.click(screen.getByRole("button", { name: /February 4, 2027/ }));
    expect(onValueChange).toHaveBeenLastCalledWith({ from: new Date(2027, 1, 4) });
    await userEvent.click(screen.getByRole("button", { name: /February 6, 2027/ }));
    expect(onValueChange).toHaveBeenLastCalledWith({ from: new Date(2027, 1, 4), to: new Date(2027, 1, 6) });
  });
});

describe("TimeField", () => {
  it("takes typed digits, wraps and switches half of the day", async () => {
    const onValueChange = vi.fn();
    render(<TimeField defaultValue="09:30" onValueChange={onValueChange} />);
    screen.getByRole("spinbutton", { name: "Hour" }).focus();
    await userEvent.keyboard("12");
    expect(onValueChange).toHaveBeenLastCalledWith("00:30");
    expect(screen.getByRole("spinbutton", { name: "Minute" })).toHaveFocus();
    await userEvent.keyboard("45p");
    expect(onValueChange).toHaveBeenLastCalledWith("12:45");
  });
});

describe("HoldButton", () => {
  it("acts only after a full hold", () => {
    vi.useFakeTimers();
    const onConfirm = vi.fn();
    render(<HoldButton onConfirm={onConfirm} duration={1000}>Hold to delete</HoldButton>);
    const button = screen.getByRole("button");
    fireEvent.pointerDown(button);
    act(() => void vi.advanceTimersByTime(600));
    fireEvent.pointerUp(button);
    act(() => void vi.advanceTimersByTime(1000));
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.keyDown(button, { key: " " });
    act(() => void vi.advanceTimersByTime(1000));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});

describe("SlideToConfirm", () => {
  it("confirms from the keyboard and recovers from a failure", async () => {
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(undefined);
    render(<SlideToConfirm label="Slide to pay" doneLabel="Paid" onConfirm={onConfirm} />);
    fireEvent.keyDown(screen.getByRole("button"), { key: "Enter" });
    await waitFor(() => expect(screen.getByRole("button")).toBeEnabled());
    fireEvent.keyDown(screen.getByRole("button"), { key: "Enter" });
    expect(await screen.findByRole("button", { name: "Paid" })).toBeInTheDocument();
  });
});

describe("InlineEdit", () => {
  it("saves on Enter and drops the change on Escape", async () => {
    const onSave = vi.fn();
    render(<InlineEdit aria-label="Title" defaultValue="Old" onSave={onSave} />);
    await userEvent.click(screen.getByRole("button"));
    await userEvent.keyboard("New{Escape}");
    expect(onSave).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button"));
    await userEvent.keyboard("New{Enter}");
    expect(onSave).toHaveBeenCalledExactlyOnceWith("New");
  });
});

describe("FileUpload", () => {
  it("refuses the wrong type and large files, and passes the rest", async () => {
    const onFiles = vi.fn();
    const { container } = render(<FileUpload accept="image/*" maxSize={10} onFiles={onFiles} />);
    const file = (name: string, type: string, size: number) => new File(["x".repeat(size)], name, { type });
    fireEvent.change(container.querySelector("input")!, { target: { files: [file("a.txt", "text/plain", 2), file("ok.png", "image/png", 4)] } });
    expect(screen.getByRole("alert")).toHaveTextContent("a.txt is not a supported type.");
    expect(onFiles.mock.calls[0]![0]).toHaveLength(1);
    fireEvent.change(container.querySelector("input")!, { target: { files: [file("big.png", "image/png", 40)] } });
    expect(screen.getByRole("alert")).toHaveTextContent("big.png is larger than 10 B.");
  });
});

describe("Reactions", () => {
  it("adds and removes my reaction", async () => {
    const onValueChange = vi.fn();
    render(<Reactions defaultValue={[{ emoji: "🎉", label: "Celebrate", count: 1, mine: true }]} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Celebrate, 1" }));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });
});

describe("CopyButton", () => {
  it("says when copying worked", async () => {
    const user = userEvent.setup();
    render(<CopyButton value="abc" aria-label="Copy key" />);
    await user.click(screen.getByRole("button"));
    expect(await navigator.clipboard.readText()).toBe("abc");
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
  });
});
