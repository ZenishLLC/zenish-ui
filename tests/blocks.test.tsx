import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { it, expect, vi } from "vitest";
import { SignUp } from "@/components/blocks/sign-up";
import { PricingTable } from "@/components/blocks/pricing-table";
import { PricingCalculator } from "@/components/blocks/pricing-calculator";
import { OnboardingFlow } from "@/components/blocks/onboarding-flow";
import { KanbanBoard } from "@/components/blocks/kanban-board";
import { CartDrawer } from "@/components/blocks/cart-drawer";
import { ProductGrid } from "@/components/blocks/product-grid";
import { VerifyEmail } from "@/components/blocks/verify-email";
import { Checkout } from "@/components/blocks/checkout";

it("keeps incomplete signups local and accepts valid details", async () => {
  const user = userEvent.setup(),
    save = vi.fn();
  render(<SignUp onSubmit={save} />);
  await user.click(screen.getByRole("button", { name: "Create account" }));
  expect(screen.getByText(/Enter a complete address/)).toBeVisible();
  expect(save).not.toHaveBeenCalled();
  await user.type(screen.getByLabelText("Full name"), "Lea Ford");
  await user.type(screen.getByLabelText("Email address"), "lea@example.com");
  await user.type(screen.getByLabelText("Password"), "a long passphrase");
  await user.click(screen.getByRole("button", { name: "Create account" }));
  expect(save).toHaveBeenCalledOnce();
});

it("changes plan prices to annual totals", async () => {
  render(<PricingTable />);
  expect(screen.getByText("$36")).toBeVisible();
  await userEvent.click(screen.getByRole("radio", { name: "Yearly" }));
  expect(screen.getByText("$360")).toBeVisible();
});

it("quotes annual seats at the discounted rate", async () => {
  const select = vi.fn();
  render(<PricingCalculator onSelect={select} />);
  await userEvent.click(screen.getByLabelText("Increase"));
  await userEvent.click(screen.getByRole("radio", { name: "Yearly" }));
  await userEvent.click(screen.getByText("Save estimate"));
  expect(select).toHaveBeenCalledWith(5, 720, "yearly");
});

it("validates workspace details and retains them through review", async () => {
  const save = vi.fn(),
    user = userEvent.setup();
  render(<OnboardingFlow onSubmit={save} />);
  await user.click(screen.getByText("Continue"));
  expect(screen.getByRole("alert")).toHaveTextContent("Enter a workspace name");
  await user.type(screen.getByLabelText("Workspace name"), "Oak Press");
  await user.click(screen.getByText("Continue"));
  await user.click(screen.getByText("Review artwork"));
  await user.click(screen.getByText("Continue"));
  expect(screen.getByText("Oak Press")).toBeVisible();
  await user.click(screen.getByText("Create workspace"));
  expect(save).toHaveBeenCalledWith("Oak Press", "Review artwork");
});

it("moves a task with the keyboard", async () => {
  const user = userEvent.setup(),
    move = vi.fn();
  render(<KanbanBoard onValueChange={move} />);
  screen.getByRole("button", { name: "Move Order cover stock" }).focus();
  await user.keyboard("{ArrowDown}");
  const option = await screen.findByRole("menuitem", { name: "In progress" });
  expect(option).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(move.mock.calls[0]?.[0][0].stage).toBe("In progress");
  expect(screen.getByRole("status")).toHaveTextContent("Order cover stock moved to In progress");
  expect(screen.getByRole("button", { name: "Move Order cover stock" })).toHaveFocus();
});

it("recalculates the subtotal when cart lines change", async () => {
  const user = userEvent.setup();
  render(<CartDrawer />);
  await user.click(screen.getByText(/View cart/));
  expect(await screen.findByText("$49.00")).toBeVisible();
  await user.click(screen.getAllByLabelText("Increase")[0]!);
  expect(screen.getByText("$73.00")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Remove Pocket atlas" }));
  expect(screen.getByRole("status")).toHaveTextContent("$48.00");
});

it("combines category and price filters and recovers from an empty result", async () => {
  render(<ProductGrid />);
  await userEvent.click(screen.getByText("Prints"));
  expect(screen.getByText("West Pier")).toBeVisible();
  await userEvent.click(screen.getByText("Under $20"));
  expect(screen.getByRole("status")).toHaveTextContent("No editions match");
  await userEvent.click(screen.getByText("Books"));
  expect(screen.getByText("Pocket atlas")).toBeVisible();
});

it("submits a complete one-time code including the leading zero", async () => {
  const save = vi.fn(),
    user = userEvent.setup();
  render(<VerifyEmail onSubmit={save} />);
  await user.click(screen.getByRole("textbox", { name: "Email code" }));
  await user.paste("012345");
  await user.click(screen.getByText("Verify email"));
  expect(save.mock.calls[0]?.[0].get("code")).toBe("012345");
});

it("includes express shipping once in the invoice total", async () => {
  const save = vi.fn(),
    user = userEvent.setup();
  render(<Checkout onSubmit={save} />);
  await user.type(screen.getByLabelText("Billing email"), "lea@example.com");
  await user.type(screen.getByLabelText("Delivery address"), "3 Mill St, Salem, OR 97301");
  await user.click(screen.getByText("Express"));
  await user.click(screen.getByText("Place order"));
  expect(save).toHaveBeenCalledWith(expect.any(FormData), 6300);
  expect(save.mock.calls[0]?.[0].get("delivery")).toBe("Express");
});
