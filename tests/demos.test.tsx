import { render } from "@testing-library/react";
import { act, type ComponentType } from "react";
import { describe, expect, it, vi } from "vitest";

/** Every demo must mount and unmount without React warnings. */
const demos = import.meta.glob<{ default: ComponentType }>("../registry/demos/*.tsx");

describe("demos", () => {
  for (const [path, load] of Object.entries(demos)) {
    it(path.split("/").at(-1)!, async () => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const { default: Demo } = await load();
      const view = render(<Demo />);
      await act(async () => {});
      expect(view.container.innerHTML).not.toBe("");
      view.unmount();
      const messages = error.mock.calls.map((call) => call.map(String).join(" ")).filter((m) => !m.includes("Not implemented"));
      error.mockRestore();
      expect(messages).toEqual([]);
    });
  }
});
