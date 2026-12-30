import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { it, expect, vi } from "vitest";
import { SignUp } from "@/components/blocks/sign-up";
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
import { PricingTable } from "@/components/blocks/pricing-table";
import { PricingCalculator } from "@/components/blocks/pricing-calculator";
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
