import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LikeButton } from "@/components/ui/like-button";
import { NumberTicker } from "@/components/ui/number-ticker";
import { TextMorph } from "@/components/ui/text-morph";
import { TextReveal } from "@/components/ui/text-reveal";
import { Typewriter } from "@/components/ui/typewriter";

afterEach(() => vi.useRealTimers());

/** What a screen reader hears: everything outside aria-hidden. */
const heard = (node: HTMLElement) => {
  const copy = node.cloneNode(true) as HTMLElement;
  copy.querySelectorAll("[aria-hidden=true]").forEach((e) => e.remove());
  return copy.textContent;
};

describe("animated text", () => {
  it("is read once, as a plain sentence", () => {
    const { container } = render(<><TextReveal by="character">Close the books</TextReveal><TextMorph>Saved</TextMorph><NumberTicker value={1204.5} format={{ style: "currency", currency: "USD" }} /></>);
    expect(heard(container)).toBe("Close the booksSaved$1,204.50");
  });
});

describe("Typewriter", () => {
  it("erases and types the next word, then stops on unmount", () => {
    vi.useFakeTimers();
    const view = render(<Typewriter words={["ab", "cd"]} speed={10} hold={100} />);
    const shown = () => view.container.querySelector("[aria-hidden]:last-child")!.textContent;
    expect(shown()).toBe("ab");
    for (let i = 0; i < 40 && shown() !== "cd"; i++) act(() => void vi.advanceTimersToNextTimer());
    expect(shown()).toBe("cd");
    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("LikeButton", () => {
  it("counts me in and out", () => {
    render(<LikeButton count={9} />);
    fireEvent.click(screen.getByRole("button", { name: "Like, 9" }));
    fireEvent.click(screen.getByRole("button", { name: "Like, 10", pressed: true }));
    expect(screen.getByRole("button", { name: "Like, 9", pressed: false })).toBeInTheDocument();
  });
});
