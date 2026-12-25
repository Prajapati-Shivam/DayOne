import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 320, height: 740 } });

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const enter = (page: Page, name: string) => button(page, name).press("Enter");
const toggle = (page: Page, name: RegExp) =>
  page.getByRole("checkbox", { name }).press("Space");
const number = (page: Page, name: string, value: string) =>
  page.getByRole("spinbutton", { name, exact: true }).pressSequentially(value);
async function choose(page: Page, name: string, value: string) {
  const field = page.getByRole("combobox", { name, exact: true });
  await field.press("Home");
  const offset = await field.evaluate((element, value) => {
    const select = element as HTMLSelectElement;
    return (
      Array.from(select.options).findIndex((option) => option.value === value) -
      select.selectedIndex
    );
  }, value);
  for (let index = 0; index < offset; index++)
    await page.keyboard.press("ArrowDown");
  await expect(field).toHaveValue(value);
}
async function open(page: Page, role: string, task: string) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page
    .getByRole("link", { name: `Open ${role} workspace`, exact: true })
    .press("Enter");
  await enter(page, "Start workday");
  await expect(page.getByRole("region", { name: "Inbox" })).toContainText(
    "09:00",
  );
  await enter(page, "Open assignment");
  await expect(page.getByRole("heading", { name: task })).toBeFocused();
  await enter(page, "Task board and timeline");
  await expect(
    page.getByRole("region", { name: "Task board and timeline" }),
  ).toContainText("Locked until the preceding step is complete");
  await enter(page, "Task board and timeline");
}
async function checkWidth(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
}
async function finish(page: Page, name: string) {
  await enter(page, "Acknowledge handoff");
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Workday report" }),
  ).toBeFocused();
  await expect(page.getByRole("heading", { name: /· 2\/2/ })).toHaveCount(3);
  await checkWidth(page);
}

test("Product Manager keeps the original scope after rejecting an oversized revision", async ({
  page,
}) => {
  await open(page, "Product Manager", "Prioritize the backlog");
  await enter(page, "Submit work");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "at least one",
  );
  for (const item of [
    /Address normalization/,
    /Address validation/,
    /Delivery status copy/,
    /Operations export/,
  ])
    await toggle(page, item);
  await enter(page, "Submit work");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "six-point capacity",
  );
  await toggle(page, /Operations export/);
  await enter(page, "Submit work");
  await expect(
    page.getByRole("heading", { name: "Write the stakeholder update" }),
  ).toBeFocused();
  await choose(page, "Release outcome", "failures");
  await choose(page, "Success signal", "failures");
  await choose(page, "Deferred item", "export");
  await choose(page, "Reason for deferring", "capacity");
  await enter(page, "Submit work");
  await choose(page, "Release response", "revise");
  await toggle(page, /Delivery window help/);
  await choose(page, "Reason for the response", "help");
  await choose(page, "Follow-up", "product");
  await enter(page, "Submit release response");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "six-point capacity",
  );
  await expect(
    page.getByRole("checkbox", { name: /Delivery window help/ }),
  ).toBeChecked();
  await checkWidth(page);
  await choose(page, "Release response", "keep");
  await choose(page, "Reason for the response", "protect");
  await choose(page, "Follow-up", "support");
  await enter(page, "Submit release response");
  await expect(page.getByLabel("Accepted decision")).toContainText(
    "Displaced: None",
  );
  await finish(page, "Original plan scheduled");
  await expect(page.getByText(/Support uses a temporary reply/)).toBeVisible();
});

test("Data Analyst holds publication and sends a verification update", async ({
  page,
}) => {
  await open(page, "Data Analyst", "Clean and summarize the delivery table");
  await toggle(page, /Remove duplicate delivery IDs/);
  await toggle(page, /Trim region labels/);
  await choose(page, "Filter region", "East");
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(6);
  await choose(page, "Filter region", "West");
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(6);
  await checkWidth(page);
  for (const [label, value] of Object.entries({
    "East late deliveries": "2",
    "East known outcomes": "5",
    "East late rate (%)": "40",
    "West late deliveries": "1",
    "West known outcomes": "5",
    "West late rate (%)": "20",
  }))
    await number(page, label, value);
  await enter(page, "Submit work");
  await expect(page.getByRole("figure")).toContainText(
    "East: 2/5 known outcomes (40%)",
  );
  await choose(page, "Finding", "east");
  await choose(page, "Caveat", "sample");
  await enter(page, "Submit work");
  await expect(
    page.getByText("East: 2/4 known outcomes (50%)", { exact: true }),
  ).toBeVisible();
  await choose(page, "Publication decision", "hold");
  await number(page, "Updated East known outcomes", "4");
  await choose(page, "Publication follow-up", "verify");
  await enter(page, "Submit publication decision");
  await expect(page.getByLabel("Accepted decision")).not.toContainText("50%");
  await finish(page, "Publication on hold");
  await expect(
    page.getByText(/Operations received a verification status update/),
  ).toBeVisible();
});

test("Digital Marketer focuses the reduced budget on one audience", async ({
  page,
}) => {
  await open(page, "Digital Marketer", "Allocate the campaign budget");
  await choose(page, "Local first-time senders allocation", "300");
  await choose(page, "Small merchants allocation", "300");
  await enter(page, "Submit work");
  await number(page, "Senders cost per signup", "10");
  await number(page, "Merchants cost per signup", "15");
  await choose(page, "Recommended audience", "senders");
  await choose(page, "Pilot rationale", "cost");
  await enter(page, "Submit work");
  await choose(page, "Launch approach", "focused");
  await choose(page, "Local first-time senders allocation", "300");
  await choose(page, "Next measurement", "efficiency");
  await checkWidth(page);
  await enter(page, "Submit launch decision");
  await expect(page.getByLabel("Accepted decision")).toContainText(
    "Local first-time senders via Search: 300 credits",
  );
  await expect(page.getByLabel("Accepted decision")).not.toContainText(
    "Small merchants",
  );
  await finish(page, "Focused launch approved");
});
