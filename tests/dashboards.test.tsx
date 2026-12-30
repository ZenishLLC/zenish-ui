import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AgentConsole } from "@/components/blocks/agent-console";
import { ChatApp } from "@/components/blocks/chat-app";
import { FinanceDashboard } from "@/components/blocks/finance-dashboard";
import { StatusPage } from "@/components/blocks/status-page";
import { UsageDashboard } from "@/components/blocks/usage-dashboard";

describe("ChatApp", () => {
  it("streams a reply, then lets people stop the next one", async () => {
    let release = () => {};
    const gate = new Promise<void>((done) => (release = done));
    const seen: AbortSignal[] = [];
    async function* reply(text: string, { signal }: { signal: AbortSignal }) {
      seen.push(signal);
      yield `Re: ${text}. `;
      if (seen.length > 1) await gate;
      yield "Done.";
    }
    render(<ChatApp defaultTurns={[]} reply={reply} />);
    await userEvent.type(screen.getByRole("textbox", { name: /ask|message|prompt/i }), "hello{Enter}");
    expect(await screen.findByText(/Re: hello\. Done\./, { selector: "[role=status]" })).toBeInTheDocument();
    await userEvent.type(screen.getByRole("textbox", { name: /ask|message|prompt/i }), "again{Enter}");
    await screen.findByText(/Re: again\./);
    await userEvent.click(screen.getByRole("button", { name: /stop/i }));
    expect(seen[1]!.aborted).toBe(true);
    await act(async () => release());
    expect(screen.queryByText(/Re: again\. Done\./)).toBeNull();
  });
  it("explains a dropped connection", async () => {
    // oxlint-disable-next-line require-yield
    async function* reply(): AsyncGenerator<string> {
      throw new Error("offline");
    }
    render(<ChatApp defaultTurns={[]} reply={reply} />);
    await userEvent.click(screen.getByRole("button", { name: "Plan the day" }));
    expect(await screen.findByText(/connection dropped/, { selector: "[role=status]" })).toBeInTheDocument();
  });
});

describe("AgentConsole", () => {
  it("clears an approval once it is answered", async () => {
    const onDecide = vi.fn();
    render(<AgentConsole onDecide={onDecide} />);
    await userEvent.click(screen.getByRole("button", { name: "Publish" }));
    await userEvent.click(screen.getByRole("button", { name: "Not now" }));
    expect(onDecide.mock.calls).toEqual([["publish", true], ["migrate", false]]);
    expect(screen.getByText("Nothing is waiting on you.")).toBeInTheDocument();
  });
  it("handles an empty team", () => {
    render(<AgentConsole agents={[]} />);
    expect(screen.getByText("No agents yet")).toBeInTheDocument();
  });
});

describe("FinanceDashboard", () => {
  it("filters by direction and totals the accounts", async () => {
    render(<FinanceDashboard accounts={[{ id: "a", name: "A", detail: "", balance: 10.5 }, { id: "b", name: "B", detail: "", balance: -0.25 }]} />);
    expect(screen.getAllByText("$10.25").length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole("radio", { name: "Money in" }));
    const rows = within(screen.getByRole("table")).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(3);
    rows.forEach((row) => expect(row).toHaveTextContent("+$"));
  });
});

describe("UsageDashboard", () => {
  it("warns only near the limit", () => {
    const { rerender } = render(<UsageDashboard limit={500} />);
    expect(screen.getByText(/You have used 83%/)).toBeInTheDocument();
    rerender(<UsageDashboard limit={5000} />);
    expect(screen.queryByText(/You have used/)).toBeNull();
  });
});

describe("StatusPage", () => {
  it("leads with the worst state and checks the email address", async () => {
    const onSubscribe = vi.fn();
    render(<StatusPage onSubscribe={onSubscribe} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Webhooks is slow right now");
    await userEvent.click(screen.getByRole("button", { name: "Get updates" }));
    await userEvent.type(await screen.findByLabelText("Email"), "nope{Enter}");
    expect(await screen.findByText(/Enter an email address/)).toBeInTheDocument();
    expect(onSubscribe).not.toHaveBeenCalled();
    await userEvent.clear(screen.getByLabelText("Email"));
    await userEvent.type(screen.getByLabelText("Email"), "a@b.co{Enter}");
    expect(onSubscribe).toHaveBeenCalledWith("a@b.co");
  });
});
