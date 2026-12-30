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
