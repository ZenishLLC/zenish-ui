import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button, ButtonLink } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { MultiCombobox } from "@/components/ui/combobox";
import { OtpInput } from "@/components/ui/otp-input";
import { passwordScore } from "@/components/ui/password-field";
import { TagInput } from "@/components/ui/tag-input";
import { Select } from "@/components/ui/select";
import { Tab, Tabs, TabsList, TabsPanel } from "@/components/ui/tabs";

describe("Button", () => {
  it("ignores clicks while loading but keeps its name", async () => {
    const onClick = vi.fn();
    render(<Button loading onClick={onClick}>Save changes</Button>);
    const button = screen.getByRole("button", { name: /save changes/i });
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });
});

describe("ButtonLink", () => {
  it("stays a link for assistive tech", () => {
    render(<ButtonLink render={<a href="/pricing" />}>See pricing</ButtonLink>);
    expect(screen.getByRole("link", { name: "See pricing" })).toHaveAttribute("href", "/pricing");
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("Field", () => {
  it("labels its control and announces the error", () => {
    render(<Field label="URL" error="Use lowercase letters."><Input /></Field>);
    const input = screen.getByLabelText("URL");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Use lowercase letters.");
  });
});

describe("Checkbox", () => {
  it("toggles from its label text", async () => {
    render(<Checkbox>Mentions</Checkbox>);
    await userEvent.click(screen.getByText("Mentions"));
    expect(screen.getByRole("checkbox")).toBeChecked();
  });
});

describe("Select", () => {
  it("shows the chosen label and reports the value", async () => {
    const onValueChange = vi.fn();
    render(<Select aria-label="Region" options={[{ value: "fra", label: "Frankfurt" }, { value: "hnd", label: "Tokyo" }]} defaultValue="fra" onValueChange={(value) => onValueChange(value)} />);
    expect(screen.getByRole("combobox")).toHaveTextContent("Frankfurt");
    screen.getByRole("combobox").focus();
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("hnd");
  });
});

describe("Tabs", () => {
  it("moves with the arrow keys", async () => {
    render(<Tabs defaultValue="a"><TabsList><Tab value="a">One</Tab><Tab value="b">Two</Tab></TabsList><TabsPanel value="a">First</TabsPanel><TabsPanel value="b">Second</TabsPanel></Tabs>);
    await userEvent.click(screen.getByRole("tab", { name: "One" }));
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(await screen.findByText("Second")).toBeVisible();
  });
});

describe("OtpInput", () => {
  it("names every box and reports a pasted code", async () => {
    const onValueComplete = vi.fn();
    render(<OtpInput aria-label="Verification code" onValueComplete={(value) => onValueComplete(value)} />);
    const first = screen.getByRole("textbox", { name: "Verification code" });
    expect(screen.getAllByRole("textbox", { name: /Digit \d of 6|Verification code/ })).toHaveLength(6);
    await userEvent.click(first);
    await userEvent.paste("482913");
    expect(onValueComplete).toHaveBeenCalledWith("482913");
  });
});

describe("TagInput", () => {
  it("splits a pasted list, refuses repeats and removes with Backspace", async () => {
    const onValueChange = vi.fn();
    render(<TagInput aria-label="Tags" defaultValue={["one"]} onValueChange={onValueChange} />);
    const input = screen.getByLabelText("Tags");
    await userEvent.type(input, "two,");
    expect(onValueChange).toHaveBeenLastCalledWith(["one", "two"]);
    await userEvent.type(input, "ONE{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("ONE is already here.");
    await userEvent.clear(input);
    await userEvent.type(input, "{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith(["one"]);
  });
});

describe("MultiCombobox", () => {
  it("removes a chip by its button", async () => {
    const onValueChange = vi.fn();
    render(<MultiCombobox aria-label="Skills" options={[{ value: "a", label: "Animation" }, { value: "d", label: "Data" }]} defaultValue={["a", "d"]} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByLabelText("Remove Animation"));
    expect(onValueChange).toHaveBeenLastCalledWith(["d"]);
  });
});

describe("passwordScore", () => {
  it("rewards length over symbols", () => {
    expect(passwordScore("aB1!")).toBe(0);
    expect(passwordScore("correct horse battery")).toBeGreaterThan(passwordScore("Passw0rd!"));
  });
});
