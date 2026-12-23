import { expect, test } from "@playwright/test";

test("guided Developer workday resumes after reload and archives both endings", async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
  await page.goto("/");
  await page.getByRole("link", { name: "Open guided Developer demo" }).click();
  const start = async (alternate = false) => {
    await page
      .getByRole("button", {
        name: alternate ? "Start another workday" : "Start workday",
      })
      .click();
    await page.getByRole("button", { name: "Open assignment" }).click();
    await page.getByLabel("Line to flag").selectOption("comparison");
    await page.getByLabel("Proposed repair").selectOption("inclusive");
    await expect(
      page.getByRole("row", { name: "5000¢ Paid Free" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Submit work" }).click();
    await page
      .getByLabel("Expected shipping for 4999 cents")
      .selectOption("paid");
    await page.getByRole("button", { name: "Submit work" }).click();
    await expect(page.getByRole("main").getByRole("alert")).toContainText(
      "5000-cent cutoff",
    );
    await page
      .getByLabel("Expected shipping for 5000 cents")
      .selectOption("free");
    await page
      .getByLabel("Expected shipping for 5001 cents")
      .selectOption("free");
    await page.getByRole("button", { name: "Submit work" }).click();
    await expect(
      page.getByRole("heading", { name: "Partner traffic update" }),
    ).toBeVisible();
  };
  await start();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Partner traffic update" }),
  ).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("developer-event.png"),
    fullPage: true,
  });
  await page.getByLabel("Release scope").selectOption("limit");
  await page.getByLabel("Safeguard").selectOption("rollback");
  await page.getByLabel("Follow-up owner").selectOption("release");
  await page.getByRole("button", { name: "Submit release decision" }).click();
  await page.getByRole("button", { name: "Acknowledge handoff" }).click();
  await expect(
    page.getByRole("heading", { name: "First-party rollout" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: /· 2\/2/ })).toHaveCount(3);
  await start(true);
  await page.getByLabel("Release scope").selectOption("hold");
  await page.getByLabel("Safeguard").selectOption("contract");
  await page.getByLabel("Follow-up owner").selectOption("release");
  await page.getByRole("button", { name: "Submit release decision" }).click();
  await page.getByRole("button", { name: "Acknowledge handoff" }).click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Staging hold" }),
  ).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("developer-staging.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: /First-party rollout/ }).click();
  await expect(
    page.getByRole("heading", { name: "First-party rollout" }),
  ).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("developer-rollout.png"),
    fullPage: true,
  });
});

test("restart confirms slot replacement and preserves the guided demo", async ({
  page,
}) => {
  test.setTimeout(60_000);
  for (const slot of ["developer-demo", "developer"]) {
    await page.goto(`/work/${slot}`);
    await page.getByRole("button", { name: "Start workday" }).click();
    await page.getByRole("button", { name: "Open assignment" }).press("Enter");
    await expect(
      page.getByRole("heading", { name: "Review the shipping rule" }),
    ).toBeVisible();
  }
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Restart workday" }).click();
  await expect(
    page.getByRole("heading", { name: "Review the shipping rule" }),
  ).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Restart workday" }).click();
  await expect(
    page.getByRole("heading", { name: "Shipping escalation" }),
  ).toBeVisible();
  await page.goto("/work/developer-demo");
  await expect(
    page.getByRole("heading", { name: "Review the shipping rule" }),
  ).toBeVisible();
});
