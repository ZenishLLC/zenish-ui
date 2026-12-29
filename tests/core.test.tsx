import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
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
