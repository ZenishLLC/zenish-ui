import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BottomNav } from "@/components/ui/bottom-nav";
import { ConfirmPopover } from "@/components/ui/confirm-popover";
import { CoverFlow } from "@/components/ui/cover-flow";
import { FlipCard } from "@/components/ui/flip-card";
import { NotificationStack } from "@/components/ui/notification-stack";
import { PaymentCard } from "@/components/ui/payment-card";
import { Poll } from "@/components/ui/poll";
import { RadialMenu } from "@/components/ui/radial-menu";

describe("Poll", () => {
  it("hides results until a vote and lets people take it back", async () => {
    const onVote = vi.fn();
    render(<Poll question="Tea?" options={[{ id: "y", label: "Yes", votes: 1 }, { id: "n", label: "No", votes: 2 }]} onVote={onVote} />);
    expect(screen.queryByText("50")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /Yes/ }));
    expect(screen.getAllByText("50")).toHaveLength(2);
    expect(screen.getByRole("status")).toHaveTextContent("4 votes");
    await userEvent.click(screen.getByRole("button", { name: /Yes/ }));
    expect(onVote.mock.calls).toEqual([["y"], [null]]);
  });
});

describe("NotificationStack", () => {
  it("opens the pile before selecting, then dismisses one", async () => {
    const onDismiss = vi.fn();
    const onSelect = vi.fn();
    render(<NotificationStack title="Messages" items={[{ id: "1", title: "Ada" }, { id: "2", title: "Lee" }]} onDismiss={onDismiss} onSelect={onSelect} />);
    await userEvent.click(screen.getByRole("button", { name: "Ada" }));
    expect(onSelect).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Lee" }));
    expect(onSelect).toHaveBeenCalledWith("2");
    await userEvent.click(screen.getByRole("button", { name: "Dismiss Lee" }));
    expect(onDismiss).toHaveBeenCalledWith("2");
  });
});

describe("ConfirmPopover", () => {
  it("stays open when the action fails", async () => {
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(1);
    render(<ConfirmPopover trigger={<button type="button">Remove</button>} title="Remove it?" confirmLabel="Yes, remove" onConfirm={onConfirm} />);
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    await userEvent.click(await screen.findByRole("button", { name: "Yes, remove" }));
    expect(screen.getByText("Remove it?")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Yes, remove" }));
    await waitFor(() => expect(screen.queryByText("Remove it?")).toBeNull());
  });
});

describe("other pieces", () => {
  it("moves covers with the keyboard and stops at the ends", () => {
    const onSelect = vi.fn();
    render(<CoverFlow aria-label="Albums" items={["a", "b"].map((id) => ({ id, title: id, cover: <i /> }))} onSelect={onSelect} />);
    const slider = screen.getByRole("slider");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(onSelect.mock.calls).toEqual([["b"]]);
  });
  it("exposes only the visible side of a flip card", async () => {
    render(<FlipCard aria-label="Show the answer" front="Question" back="Answer" />);
    expect(screen.getByText("Answer")).toHaveAttribute("aria-hidden", "true");
    await userEvent.click(screen.getByRole("button"));
    expect(screen.getByText("Question")).toHaveAttribute("aria-hidden", "true");
  });
  it("never reads out a whole card number", () => {
    render(<PaymentCard number="4000 1234 5678 9010" />);
    expect(screen.getByRole("img")).toHaveAccessibleName("Card preview, ending in 9010");
  });
  it("keeps links as links in the bottom navigation", async () => {
    const onValueChange = vi.fn();
    render(<BottomNav items={[{ id: "home", label: "Home", icon: <i />, href: "#home" }, { id: "alerts", label: "Alerts", icon: <i />, badge: 120 }]} onValueChange={onValueChange} />);
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
    await userEvent.click(screen.getByRole("button", { name: "Alerts, 120 new" }));
    expect(onValueChange).toHaveBeenCalledWith("alerts");
  });
  it("moves the bottom navigation pill to the active item without scaling it", async () => {
    const { container } = render(<BottomNav items={["Home", "Search", "You"].map((label) => ({ id: label, label, icon: <i /> }))} />);
    const pill = container.querySelector<HTMLElement>("[data-slot=bottom-nav-pill]")!;
    expect([pill.style.insetInlineStart, pill.style.insetInlineEnd]).toEqual(["0rem", "6rem"]);
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    expect([pill.style.insetInlineStart, pill.style.insetInlineEnd]).toEqual(["3rem", "3rem"]);
    expect(pill.style.transform).toBe("");
  });
  it("runs a radial action", async () => {
    const onSelect = vi.fn();
    render(<RadialMenu items={["Like", "Share", "Copy"].map((label) => ({ label, icon: <i />, onSelect: () => onSelect(label) }))}>Canvas</RadialMenu>);
    fireEvent.contextMenu(screen.getByText("Canvas"));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Share" }));
    expect(onSelect).toHaveBeenCalledWith("Share");
  });
});
