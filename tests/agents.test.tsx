import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { PromptInput } from "@/components/ai/prompt-input";
import { MessageScroller } from "@/components/ai/message-scroller";
import { ToolCall } from "@/components/ai/tool-call";
import { ApprovalCard } from "@/components/ai/approval-card";
import { ModelPicker } from "@/components/ai/model-picker";
import { AiEdit } from "@/components/ai/ai-edit";

it("keeps newlines, sends once and stops generation", async () => {
  const user = userEvent.setup(),
    send = vi.fn(),
    stop = vi.fn();
  const view = render(<PromptInput onSend={send} />);
  await user.type(screen.getByRole("textbox"), "One{Shift>}{Enter}{/Shift}Two{Enter}");
  expect(send).toHaveBeenCalledWith("One\nTwo", []);
  expect(screen.getByRole("textbox")).toHaveValue("");
  view.rerender(<PromptInput onSend={send} onStop={stop} />);
  await user.type(screen.getByRole("textbox"), "Wait{Enter}");
  await user.click(screen.getByRole("button", { name: "Stop" }));
  expect(stop).toHaveBeenCalledOnce();
  expect(send).toHaveBeenCalledOnce();
});

it("offers a way back after scrolling away", () => {
  render(<MessageScroller>History</MessageScroller>);
  const el = screen.getByRole("region");
  Object.defineProperties(el, { scrollHeight: { value: 600 }, clientHeight: { value: 200 } });
  fireEvent.scroll(el);
  fireEvent.click(screen.getByRole("button", { name: /latest/ }));
  expect(el.scrollTop).toBe(600);
  expect(screen.queryByRole("button")).toBeNull();
});

it("exposes tool details on demand", async () => {
  render(<ToolCall name="Search docs" state="done" input="retry" output="Found" />);
  const trigger = screen.getByRole("button");
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  await userEvent.click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("Found")).toBeVisible();
});

it("routes approval and rejection separately", async () => {
  const approve = vi.fn(),
    reject = vi.fn();
  render(<ApprovalCard action="Publish?" detail="Public" onApprove={approve} onReject={reject} />);
  await userEvent.click(screen.getByText("Reject"));
  expect(reject).toHaveBeenCalledOnce();
  expect(approve).not.toHaveBeenCalled();
  await userEvent.click(screen.getByText("Approve"));
  expect(approve).toHaveBeenCalledOnce();
});

it("changes the model with the keyboard", async () => {
  const user = userEvent.setup(),
    change = vi.fn();
  render(
    <ModelPicker
      defaultValue="fast"
      models={[
        { name: "Fast", id: "fast", detail: "Quick" },
        { name: "Large", id: "large", detail: "Deep" },
      ]}
      onValueChange={change}
    />,
  );
  await user.tab();
  await user.keyboard("{Enter}");
  await screen.findByRole("option", { name: /Large/ });
  await user.keyboard("{End}{Enter}");
  expect(change).toHaveBeenCalledWith("large");
});

it.each(["Accept", "Reject"])("%s a selected rewrite without touching adjacent text", async (action) => {
  const user = userEvent.setup(),
    rewrite = vi.fn(() => "new"),
    accept = vi.fn(),
    reject = vi.fn();
  render(<AiEdit defaultValue="The old trail" onRewrite={rewrite} onAccept={accept} onReject={reject} />);
  const field = screen.getByLabelText<HTMLTextAreaElement>("Original text");
  field.setSelectionRange(4, 7);
  await user.type(screen.getByLabelText("Rewrite instructions"), "Update");
  await user.click(screen.getByText("Rewrite"));
  expect(rewrite).toHaveBeenCalledWith("old", "Update");
  await user.click(await screen.findByText(action));
  expect(field).toHaveValue(action === "Accept" ? "The new trail" : "The old trail");
  expect(accept).toHaveBeenCalledTimes(action === "Accept" ? 1 : 0);
  expect(reject).toHaveBeenCalledTimes(action === "Reject" ? 1 : 0);
});
it("follows growing content only while pinned, then resumes after a jump", () => {
  let resize = () => {};
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  try {
    render(<MessageScroller>Live</MessageScroller>);
    const el = screen.getByRole("region");
    let height = 300;
    Object.defineProperties(el, { scrollHeight: { get: () => height }, clientHeight: { value: 100 } });
    act(resize);
    expect(el.scrollTop).toBe(300);
    el.scrollTop = 40;
    fireEvent.scroll(el);
    height = 450;
    act(resize);
    expect(el.scrollTop).toBe(40);
    fireEvent.click(screen.getByRole("button", { name: /latest/ }));
    height = 500;
    act(resize);
    expect(el.scrollTop).toBe(500);
  } finally {
    vi.unstubAllGlobals();
  }
});
