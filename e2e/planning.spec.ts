import { expect, test, type Page } from "@playwright/test";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const choose = (page: Page, label: string, value: string) =>
  page.getByRole("combobox", { name: label, exact: true }).selectOption(value);
const fill = (page: Page, label: string, value: string) =>
  page.getByRole("spinbutton", { name: label, exact: true }).fill(value);
const submit = (page: Page) => button(page, "Submit work").click();

async function open(page: Page, label: string) {
  await page.goto("/");
  await page
    .getByRole("link", { name: `Open ${label} workspace`, exact: true })
    .click();
  await button(page, "Start workday").click();
  await button(page, "Open assignment").click();
}
async function finish(page: Page, title: string) {
  await button(page, "Acknowledge handoff").click();
  await expect(
    page.getByRole("heading", { name: title, exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: /· 2\/2/ })).toHaveCount(3);
}

async function productDay(page: Page, screenshot?: string) {
  await open(page, "Product Manager");
  await page.getByLabel(/Address validation ·/).check();
  await submit(page);
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "requires address normalization",
  );
  await page.getByLabel(/Address normalization ·/).check();
  await page.getByLabel(/Delivery status copy ·/).check();
  await expect(
    page.getByText("0 points remaining.", { exact: true }),
  ).toBeVisible();
  await submit(page);
  await choose(page, "Release outcome", "failures");
  await choose(page, "Success signal", "failures");
  await choose(page, "Deferred item", "export");
  await choose(page, "Reason for deferring", "impact");
  await submit(page);
  await choose(page, "Release response", "revise");
  await page.getByLabel(/Address validation ·/).uncheck();
  await page.getByLabel(/Delivery window help ·/).check();
  await expect(
    page.getByText("1 point remaining.", { exact: true }),
  ).toBeVisible();
  await choose(page, "Reason for the response", "help");
  await choose(page, "Follow-up", "product");
  if (screenshot) await page.screenshot({ path: screenshot, fullPage: true });
  await button(page, "Submit release response").click();
  await expect(page.getByLabel("Accepted decision")).toContainText(
    "Displaced: Address validation",
  );
  await expect(page.getByLabel("Accepted decision")).toContainText(
    "1 point remaining",
  );
  await finish(page, "Delivery help added");
}

test("Product Manager revises a feasible plan after the support escalation", async ({
  page,
}, info) => {
  await productDay(page, info.outputPath("product-workspace.png"));
});

test("Data Analyst cleans, charts, and publishes the corrected regional rate", async ({
  page,
}, info) => {
  await open(page, "Data Analyst");
  await choose(page, "Filter region", "North");
  await expect(page.getByText(/No matching deliveries/)).toBeVisible();
  await button(page, "Reset filter").click();
  await page.getByLabel("Remove duplicate delivery IDs").check();
  await page.getByLabel("Trim region labels").check();
  await expect(
    page.getByText("East: 2/5 known outcomes (40%)", { exact: true }),
  ).toBeVisible();
  for (const [label, value] of Object.entries({
    "East late deliveries": "2",
    "East known outcomes": "5",
    "East late rate (%)": "40",
    "West late deliveries": "1",
    "West known outcomes": "5",
    "West late rate (%)": "101",
  }))
    await fill(page, label, value);
  await submit(page);
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "0 to 100",
  );
  await fill(page, "West late rate (%)", "20");
  await submit(page);
  await expect(page.getByRole("figure")).toContainText(
    "West: 1/5 known outcomes (20%)",
  );
  await choose(page, "Finding", "east");
  await choose(page, "Caveat", "sample");
  await page.screenshot({
    path: info.outputPath("analyst-workspace.png"),
    fullPage: true,
  });
  await submit(page);
  await expect(
    page.getByText("East: 2/4 known outcomes (50%)", { exact: true }),
  ).toBeVisible();
  await choose(page, "Publication decision", "provisional");
  await fill(page, "Updated East known outcomes", "4");
  await choose(page, "Publication follow-up", "refresh");
  await button(page, "Submit publication decision").click();
  await expect(page.getByLabel("Accepted decision")).toContainText("50%");
  await finish(page, "Provisional rates sent");
});

test("Digital Marketer compares pilot results and splits the reduced budget", async ({
  page,
}, info) => {
  test.setTimeout(60_000);
  await open(page, "Digital Marketer");
  await choose(page, "Local first-time senders allocation", "300");
  await choose(page, "Small merchants allocation", "300");
  await choose(page, "Small merchants channel", "search");
  await submit(page);
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "must use Newsletter",
  );
  await choose(page, "Small merchants channel", "newsletter");
  await expect(
    page.getByText("0 credits remaining.", { exact: true }),
  ).toBeVisible();
  await submit(page);
  await fill(page, "Senders cost per signup", "10");
  await fill(page, "Merchants cost per signup", "15");
  await choose(page, "Recommended audience", "senders");
  await choose(page, "Pilot rationale", "cost");
  await submit(page);
  await choose(page, "Launch approach", "split");
  await choose(page, "Local first-time senders allocation", "150");
  await choose(page, "Small merchants allocation", "150");
  await choose(page, "Next measurement", "compare");
  await page.screenshot({
    path: info.outputPath("marketing-workspace.png"),
    fullPage: true,
  });
  await button(page, "Submit launch decision").click();
  await expect(page.getByLabel("Accepted decision")).toContainText(
    "Local first-time senders via Search: 150 credits",
  );
  await expect(page.getByLabel("Accepted decision")).toContainText(
    "Small merchants via Newsletter: 150 credits",
  );
  await finish(page, "Split launch approved");
  await productDay(page);
  await page.getByRole("link", { name: "Compare reports" }).click();
  await expect(
    page.getByRole("heading", { name: "Product Manager" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Digital Marketer" }),
  ).toBeVisible();
  await expect(page.getByText("Enjoyment: Skipped")).toHaveCount(2);
  await page
    .getByRole("combobox", { name: "First report" })
    .selectOption({ index: 1 });
  await expect(
    page
      .getByRole("article")
      .filter({ has: page.getByRole("heading", { name: "Digital Marketer" }) }),
  ).toHaveCount(1);
  await page.screenshot({
    path: info.outputPath("mixed-comparison.png"),
    fullPage: true,
  });
});
