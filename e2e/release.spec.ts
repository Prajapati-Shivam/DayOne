import { expect, test } from "@playwright/test";

test("a fresh production visit loads local assets and each career's reference documents", async ({
  page,
  baseURL,
}) => {
  const external = new Set<string>();
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (
      url.protocol.startsWith("http") &&
      url.origin !== new URL(baseURL!).origin
    ) {
      external.add(url.origin);
    }
  });
  await page.goto("/");
  const icon = await page.locator('link[rel="icon"]').getAttribute("href");
  expect(icon).toBeTruthy();
  const response = await page.request.get(icon!);
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("image/png");
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() =>
      Array.from(document.fonts).some(
        (font) => font.family.includes("dmSans") && font.status === "loaded",
      ),
    ),
  ).toBe(true);

  for (const [slot, reference] of [
    ["developer", "Shipping policy"],
    ["designer", "Tracking brief"],
    ["product", "Support evidence"],
    ["analyst", "Data dictionary"],
    ["marketing", "Channel eligibility"],
    ["architect", "Concept grid"],
  ]) {
    await page.goto(`/work/${slot}`);
    await expect(
      page.getByRole("heading", { name: "Skills you’ll practice" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Your tools" }),
    ).toBeVisible();
    await expect(page.getByText("About 15 minutes")).toBeVisible();
    await page.getByRole("button", { name: "Start workday" }).click();
    await expect(page.getByRole("heading", { name: "Your tools" })).toHaveCount(
      0,
    );
    await expect(page.getByRole("region", { name: "Inbox" })).toContainText(
      "09:00",
    );
    await expect(
      page.getByRole("region", { name: "Task board and timeline" }),
    ).toContainText("Current step");
    await page.getByText("Reference documents", { exact: true }).press("Enter");
    await expect(
      page.locator("details[open]").getByText(`${reference}.`, { exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Open assignment" }).click();
    await expect(
      page.getByRole("button", { name: "Submit work" }),
    ).toBeVisible();
  }
  expect([...external]).toEqual([]);
});

test("a rejected write keeps the current task playable and preserves the durable checkpoint", async ({
  page,
}) => {
  await page.goto("/work/developer");
  await page.getByRole("button", { name: "Start workday" }).click();
  await expect(
    page.getByRole("heading", { name: "Shipping escalation" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Shipping escalation" }),
  ).toBeVisible();

  // Simulate a write failure in this page only. Reload restores the browser API.
  await page.evaluate(() => {
    const transaction = IDBDatabase.prototype.transaction;
    IDBDatabase.prototype.transaction = function (stores, mode, options) {
      if (mode === "readwrite")
        throw new DOMException("Simulated write failure", "QuotaExceededError");
      return transaction.call(this, stores, mode, options);
    };
  });
  await page.getByRole("button", { name: "Open assignment" }).click();
  await expect(page.getByText(/Work in this tab may be lost/)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Review the shipping rule" }),
  ).toBeVisible();
  await page.getByLabel("Line to flag").selectOption("comparison");
  await page.getByRole("button", { name: "Submit work" }).click();
  await expect(page.getByText("2 of 5 steps complete")).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Shipping escalation" }),
  ).toBeVisible();
  await expect(page.getByText(/Work in this tab may be lost/)).toHaveCount(0);
});
