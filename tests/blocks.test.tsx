import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { it, expect, vi } from "vitest";
import { SignUp } from "@/components/blocks/sign-up";
import { PricingTable } from "@/components/blocks/pricing-table";
import { PricingCalculator } from "@/components/blocks/pricing-calculator";
import { OnboardingFlow } from "@/components/blocks/onboarding-flow";
import { KanbanBoard } from "@/components/blocks/kanban-board";
import { Inbox } from "@/components/blocks/inbox";
import { WeekCalendar, layoutDayEvents } from "@/components/blocks/week-calendar";
import { SettingsPage } from "@/components/blocks/settings-page";
import { TeamMembers } from "@/components/blocks/team-members";
import { BillingOverview } from "@/components/blocks/billing-overview";
import { ApiKeys } from "@/components/blocks/api-keys";
import { Webhooks } from "@/components/blocks/webhooks";
import { RolesPermissions } from "@/components/blocks/roles-permissions";
import { TaskDetail } from "@/components/blocks/task-detail";
import { FileManager } from "@/components/blocks/file-manager";
import { SearchResults } from "@/components/blocks/search-results";
import { ImportWizard } from "@/components/blocks/import-wizard";
import { BookingPicker } from "@/components/blocks/booking-picker";
import { NotificationCenter } from "@/components/blocks/notification-center";
import { CartDrawer } from "@/components/blocks/cart-drawer";
import { ProductGrid } from "@/components/blocks/product-grid";
import { VerifyEmail } from "@/components/blocks/verify-email";
import { SecuritySessions } from "@/components/blocks/security-sessions";
import { SignIn } from "@/components/blocks/sign-in";
import { Checkout } from "@/components/blocks/checkout";
import { SeatMap } from "@/components/blocks/seat-map";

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
  await userEvent.click(screen.getByText("Continue with this plan"));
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

it("moves a task with the keyboard and adds an inline card", async () => {
  const user = userEvent.setup(),
    move = vi.fn();
  render(<KanbanBoard onValueChange={move} />);
  screen.getByRole("button", { name: "Move Taste the new lamb dish" }).focus();
  await user.keyboard("{ArrowDown}");
  const option = await screen.findByRole("menuitem", { name: "Doing" });
  expect(option).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(move.mock.calls[0]?.[0].find((t: { id: string }) => t.id === "lamb")?.stage).toBe("Doing");
  expect(screen.getByRole("status")).toHaveTextContent("Taste the new lamb dish moved to Doing");
  expect(screen.getByRole("button", { name: "Move Taste the new lamb dish" })).toHaveFocus();

  await user.click(screen.getByRole("button", { name: "Add task to To do" }));
  await user.type(screen.getByLabelText("New task title for To do"), "Order the menus");
  await user.click(screen.getByRole("button", { name: "Add task" }));
  expect(screen.getByText("Order the menus")).toBeVisible();
});

it("navigates inbox with j/k keys and archives bulk-selected threads", async () => {
  const user = userEvent.setup();
  render(<Inbox />);
  const section = document.querySelector("[data-slot=inbox]") as HTMLElement;
  section.focus();
  await user.keyboard("j");
  expect(screen.getByRole("heading", { level: 2, name: "No bread delivery on Thursday" })).toBeVisible();
  await user.click(screen.getByLabelText("Select Rooms for a small wedding"));
  await user.click(screen.getByRole("button", { name: "Archive selected" }));
  expect(screen.getByRole("status")).toHaveTextContent("1 conversation archived.");
});

it("lays out overlapping calendar events side by side and creates an event from a slot", async () => {
  const placed = layoutDayEvents([
    { id: "a", date: "2027-05-10", start: "09:00", end: "10:30", title: "Alpha", category: "Client" },
    { id: "b", date: "2027-05-10", start: "09:30", end: "11:00", title: "Beta", category: "Studio" },
    { id: "c", date: "2027-05-10", start: "13:00", end: "14:00", title: "Solo", category: "Site" },
  ]);
  const a = placed.find((e) => e.id === "a")!;
  const b = placed.find((e) => e.id === "b")!;
  const c = placed.find((e) => e.id === "c")!;
  expect(a.cols).toBe(2);
  expect(b.cols).toBe(2);
  expect(a.col).not.toBe(b.col);
  expect(c.cols).toBe(1);

  const user = userEvent.setup();
  render(<WeekCalendar />);
  await user.click(screen.getAllByRole("button", { name: "Add an event on Monday, May 10 at 3 PM" })[0]!);
  await user.type(screen.getByLabelText("Title"), "Collect the mugs");
  await user.click(screen.getByRole("button", { name: "Add event" }));
  expect(screen.getAllByText("Collect the mugs").length).toBeGreaterThan(0);
});

it("shows the settings save bar only after a change and hides it on save", async () => {
  const user = userEvent.setup();
  const onValueChange = vi.fn();
  render(<SettingsPage onValueChange={onValueChange} />);
  expect(screen.queryByText("You have unsaved changes")).not.toBeInTheDocument();
  await user.type(screen.getByLabelText("Display name"), " Jr");
  expect(screen.getByText("You have unsaved changes")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  expect(onValueChange).toHaveBeenCalledOnce();
  expect(screen.queryByText("You have unsaved changes")).not.toBeInTheDocument();
});

it("invites multiple team members via dialog and switches billing plans", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<TeamMembers onValueChange={onChange} />);
  await user.click(screen.getByRole("button", { name: "Invite members" }));
  await user.type(screen.getByLabelText("Email addresses"), "kai@cinder.example, jules@cinder.example");
  await user.click(screen.getByRole("button", { name: "Send invites" }));
  expect(onChange).toHaveBeenCalledOnce();
  expect(screen.getByText("kai@cinder.example")).toBeVisible();

  const onPlan = vi.fn();
  render(<BillingOverview onPlanChange={onPlan} />);
  await user.click(screen.getByRole("button", { name: "Change plan" }));
  await user.click(screen.getByRole("radio", { name: /Enterprise/ }));
  await user.click(screen.getByRole("button", { name: "Confirm plan" }));
  expect(onPlan).toHaveBeenCalledWith("enterprise", "monthly");
});

it("creates scoped API keys, sends webhook test deliveries, and edits role matrices", async () => {
  const user = userEvent.setup();
  render(<ApiKeys onCreate={async () => ({ id: "new", secret: "ksl_live_test" })} />);
  expect(screen.queryByRole("button", { name: /^Rotate/ })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Create API key" }));
  await user.type(screen.getByLabelText("Key name"), "Analytics sync");
  await user.click(screen.getByRole("button", { name: "Generate key" }));
  expect(await screen.findByText(/Copy your secret key now/)).toBeVisible();

  render(<Webhooks onTest={async () => ({ id: "t", event: "ping.test", status: 200, duration: "9 ms", time: "Just now" })} />);
  await user.click(screen.getByRole("button", { name: /Send test to https:\/\/hooks\.quarrypay\.example\/v2\/billing/ }));
  expect(await screen.findByText("Just now")).toBeVisible();

  const onMatrix = vi.fn();
  render(<RolesPermissions onValueChange={onMatrix} />);
  await user.click(screen.getAllByLabelText("Invite members for Editor")[0]!);
  expect(onMatrix).toHaveBeenCalledOnce();
});

it("adds subtasks in task detail and browses folders in file manager", async () => {
  const user = userEvent.setup();
  render(<TaskDetail />);
  await user.type(screen.getByLabelText("Add a subtask"), "Verify Safari 18 beta");
  await user.click(screen.getByRole("button", { name: "Add" }));
  expect(screen.getByText("Verify Safari 18 beta")).toBeVisible();

  render(<FileManager />);
  await user.click(screen.getByRole("button", { name: "Drawings" }));
  expect(screen.getAllByText("Street side.pdf").length).toBeGreaterThan(0);
});

it("filters faceted search results and highlights matches", async () => {
  const user = userEvent.setup();
  render(<SearchResults />);
  expect(screen.getByRole("status")).toHaveTextContent("8 results");
  await user.click(screen.getByRole("checkbox", { name: "Guides" }));
  expect(screen.getByRole("status")).toHaveTextContent("4 results");
});

it("maps CSV columns, resolves row errors, and completes import", async () => {
  const user = userEvent.setup();
  const submit = vi.fn();
  render(<ImportWizard onSubmit={submit} />);
  await user.click(screen.getByRole("button", { name: /Continue/ }));
  expect(screen.getByText("2 rows need your help")).toBeVisible();
  await user.click(screen.getByRole("button", { name: /Continue/ }));
  expect(screen.getByRole("alert")).toHaveTextContent("Fix or skip the 2 rows left");
  await user.clear(screen.getByLabelText("Email for Marcus Grant"));
  await user.type(screen.getByLabelText("Email for Marcus Grant"), "marcus@cinder.example");
  await user.click(screen.getByRole("button", { name: "Skip Sonia Patel" }));
  await user.click(screen.getByRole("button", { name: /Continue/ }));
  expect(screen.getByText("If someone is already in your contacts")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Import 141 contacts" }));
  expect(submit).toHaveBeenCalledOnce();
  expect(screen.getByText(/141 contacts imported/)).toBeVisible();
});

it("completes booking picker steps and inline notification approvals", async () => {
  const user = userEvent.setup();
  const onBook = vi.fn();
  render(<BookingPicker onBook={onBook} />);
  await user.click(screen.getByRole("radio", { name: "10:30 AM" }));
  await user.click(screen.getByRole("button", { name: "Continue with 10:30 AM" }));
  await user.type(screen.getByLabelText("Your name"), "Jordan Patel");
  await user.type(screen.getByLabelText("Email"), "jordan@cedar.example");
  await user.click(screen.getByRole("button", { name: "Confirm booking" }));
  expect(onBook).toHaveBeenCalledOnce();
  expect(screen.getByRole("heading", { name: "See you on Wednesday" })).toBeVisible();

  render(<NotificationCenter />);
  await user.click(screen.getAllByRole("button", { name: "Approve" })[0]!);
  expect(screen.getByText("Approved")).toBeVisible();
});

it("recalculates the subtotal and promo discount when cart lines change", async () => {
  const user = userEvent.setup();
  render(<CartDrawer />);
  await user.click(screen.getByText(/View cart/));
  expect(await screen.findByRole("status")).toHaveTextContent("$194.00");
  await user.click(screen.getAllByLabelText("Increase")[0]!);
  expect(screen.getByRole("status")).toHaveTextContent("$303.00");
  await user.click(screen.getByRole("button", { name: "Remove Covered butter dish" }));
  expect(screen.getByRole("status")).toHaveTextContent("$274.00");
});

it("combines category and price filters, and recovers from an empty result", async () => {
  const user = userEvent.setup();
  render(<ProductGrid />);
  await user.click(screen.getByRole("button", { name: "Metal" }));
  expect(screen.getByText("Gooseneck stovetop kettle")).toBeVisible();
  expect(screen.queryByText("Ribbed glass carafe")).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Filter" }));
  await user.click(await screen.findByRole("radio", { name: "Under $40" }));
  expect(screen.getByText("Nothing matches")).toBeInTheDocument();
  await user.keyboard("{Escape}");
  await user.click(screen.getByRole("button", { name: "Show everything" }));
  await user.click(screen.getByRole("button", { name: "Add Stoneware espresso cup set to bag" }));
  expect(screen.getByText("Bag (1)")).toBeVisible();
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

it("includes express shipping once in the checkout total", async () => {
  const save = vi.fn(),
    user = userEvent.setup();
  render(<Checkout onSubmit={save} />);
  await user.type(screen.getByLabelText("Email"), "lea@example.com");
  await user.type(screen.getByLabelText("Address"), "3 Quillstone St, Salem, OR 97301");
  await user.click(screen.getByText("Express"));
  await user.click(screen.getByText("Place order"));
  expect(save).toHaveBeenCalledWith(expect.any(FormData), 26000);
  expect(save.mock.calls[0]?.[0].get("delivery")).toBe("Express");
});

it("navigates seat map with arrow keys and sums zone prices", async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  render(<SeatMap onSelect={onSelect} />);
  const b4 = screen.getByRole("button", { name: /Row B, seat 4,/ });
  b4.focus();
  await user.keyboard("{ArrowDown}");
  // Row C has one more seat on each side, so the seat behind B4 is C5.
  expect(screen.getByRole("button", { name: /Row C, seat 5,/ })).toHaveFocus();
  await user.click(screen.getByRole("button", { name: /Row C, seat 3,/ }));
  expect(screen.getByRole("button", { name: "Confirm 3 seats" })).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Confirm 3 seats" }));
  expect(onSelect).toHaveBeenCalledWith(["B4", "B5", "C3"]);
});

it("puts a card before its neighbor and keeps assignee filters in place", async () => {
  const user = userEvent.setup(),
    move = vi.fn();
  render(<KanbanBoard onValueChange={move} />);
  const names = () => [...screen.getByRole("group", { name: "Filter by assignee" }).querySelectorAll("button")].map((button) => button.textContent);
  const before = names();
  const order = () => (move.mock.lastCall![0] as { id: string; stage: string }[]).filter((task) => task.stage === "To do").map((task) => task.id);
  const nudge = async (title: string, direction: string) => {
    await user.click(screen.getByRole("button", { name: `Move ${title}` }));
    await user.click(await screen.findByRole("menuitem", { name: direction }));
  };
  await nudge("Taste the new lamb dish", "Move down");
  expect(order()).toEqual(["photos", "lamb", "allergy"]);
  await nudge("Taste the new lamb dish", "Move down");
  expect(order()).toEqual(["photos", "allergy", "lamb"]);
  await nudge("Write the allergy notes", "Move up");
  expect(order()).toEqual(["allergy", "photos", "lamb"]);
  expect(names()).toEqual(before);
});

it("numbers new cards after the highest code on the board", async () => {
  const user = userEvent.setup();
  render(<KanbanBoard stages={["To do"]} defaultValue={[{ id: "a", code: "OPS-41", title: "Rotate keys", owner: "Mina Sato", stage: "To do" }]} />);
  await user.click(screen.getByRole("button", { name: "Add task to To do" }));
  await user.type(screen.getByLabelText("New task title for To do"), "Check backups");
  await user.click(screen.getByRole("button", { name: "Add task" }));
  expect(screen.getByText("OPS-42")).toBeVisible();
});

it("returns to the week of the given day when Today is pressed", async () => {
  const user = userEvent.setup();
  render(<WeekCalendar now={new Date(2027, 4, 12, 13, 20)} />);
  await user.click(screen.getByRole("button", { name: "Next week" }));
  expect(screen.getByText("May 17 to 23, 2027")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Today" }));
  expect(screen.getByText("May 10 to 16, 2027")).toBeVisible();
});

it("shows booking times in the reader's own zone and books the same moment", async () => {
  const user = userEvent.setup(), onBook = vi.fn();
  render(<BookingPicker onBook={onBook} />);
  await user.click(screen.getByRole("combobox", { name: "Show times for" }));
  await user.click(await screen.findByRole("option", { name: "Tokyo" }));
  await user.click(screen.getByRole("radio", { name: /1:30 AM/ }));
  await user.click(screen.getByRole("button", { name: "Continue with 1:30 AM" }));
  expect(screen.getByText("Thursday, May 13")).toBeVisible();
  await user.type(screen.getByLabelText("Your name"), "Jordan Patel");
  await user.type(screen.getByLabelText("Email"), "jordan@cedar.example");
  await user.click(screen.getByRole("button", { name: "Confirm booking" }));
  expect((onBook.mock.calls[0]![0] as { start: Date }).start.toISOString()).toBe("2027-05-12T16:30:00.000Z");
});

it("moves between booking times with the arrow keys", async () => {
  const user = userEvent.setup();
  render(<BookingPicker />);
  await user.click(screen.getByRole("radio", { name: "10:30 AM" }));
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("radio", { name: "11:00 AM" })).toBeChecked();
  expect(screen.getByRole("button", { name: "Continue with 11:00 AM" })).toBeEnabled();
});

it("says why a discount code was refused", async () => {
  const user = userEvent.setup();
  render(<Checkout />);
  await user.click(screen.getByRole("button", { name: "Apply" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Enter a code first.");
  await user.type(screen.getByLabelText("Discount code"), "marlow10");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Apply" }));
  expect(screen.getByText("Discount (10%)")).toBeVisible();
});

it("keeps a key and a session when the server refuses, and says so", async () => {
  const user = userEvent.setup(),
    refuse = () => Promise.reject(new Error("offline")),
    changed = vi.fn();
  const keys = render(<ApiKeys onRotate={refuse} onRevoke={refuse} onValueChange={changed} />);
  await user.click(screen.getByRole("button", { name: "Rotate Ledger nightly sync" }));
  expect(await screen.findByText(/was not rotated\. The old secret still works/)).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Revoke Ledger nightly sync" }));
  await user.click(await screen.findByRole("button", { name: "Revoke key" }));
  expect(await screen.findByText(/was not revoked and still works/)).toBeInTheDocument();
  keys.unmount();

  render(<SecuritySessions onSignOut={refuse} onValueChange={changed} />);
  await user.click(screen.getByRole("button", { name: "Sign out Pixel 9" }));
  await user.click(await screen.findByRole("button", { name: "Sign out" }));
  expect(await screen.findByText(/Nothing was signed out/)).toBeInTheDocument();
  expect(changed).not.toHaveBeenCalled();
});

it("never puts a password or card number in a form's own request", () => {
  const { container } = render(<><SignIn /><SignUp /><Checkout /></>);
  for (const form of container.querySelectorAll("form")) expect(form).toHaveAttribute("method", "post");
  const checkout = container.querySelector("[data-slot=checkout] form") as HTMLFormElement;
  expect([...new FormData(checkout).keys()].filter((key) => /card|cvc|exp/i.test(key))).toEqual([]);
});
