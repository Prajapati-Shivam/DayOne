import { expect, test } from "@playwright/test";

test("guided Developer workday resumes after reload and archives both endings", async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
  await page.goto("/");
  await page.getByRole("link", { name: /Compare reports/ }).click();
  await expect(
    page.getByText("Complete two workdays to compare your reports."),
  ).toBeVisible();
  await page.getByRole("link", { name: "Explore careers" }).click();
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
  await expect(page.getByText("3 of 5 steps complete")).toBeVisible();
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
  await expect(page.getByText("4 of 5 steps complete")).toBeVisible();
  await page.getByRole("button", { name: "Acknowledge handoff" }).click();
  await expect(page.getByText("5 of 5 steps complete")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "First-party rollout" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: /· 2\/2/ })).toHaveCount(3);
  await expect(
    page.getByText("All checks were met in this workday."),
  ).toBeVisible();
  await expect(page.getByText("2 of 2 met")).toHaveCount(3);
  await page.getByRole("combobox", { name: "Enjoyment" }).selectOption("5");
  await page.getByRole("button", { name: "Save reflection" }).click();
  await expect(page.getByText("Reflection saved.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("combobox", { name: "Enjoyment" })).toHaveValue(
    "5",
  );
  await expect(page.getByRole("combobox", { name: "Confidence" })).toHaveValue(
    "",
  );
  await page.getByRole("link", { name: "Compare reports" }).click();
  await expect(
    page.getByText("Complete one more workday to compare your reports."),
  ).toBeVisible();
  await page.getByRole("link", { name: /First-party rollout/ }).click();
  await expect(page.getByRole("combobox", { name: "Enjoyment" })).toHaveValue(
    "5",
  );
  await page.getByRole("combobox", { name: "Confidence" }).selectOption("3");
  await page.getByRole("button", { name: "Save reflection" }).click();
  await expect(page.getByText("Reflection saved.")).toBeVisible();
  await page.goto("/work/developer-demo");
  await start(true);
  await expect(page.getByText("3 of 5 steps complete")).toBeVisible();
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
  await expect(page.getByText("5 of 5 steps complete")).toBeVisible();
  await page.getByRole("button", { name: /First-party rollout/ }).click();
  await expect(
    page.getByRole("heading", { name: "First-party rollout" }),
  ).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("developer-rollout.png"),
    fullPage: true,
  });
  await page.getByRole("link", { name: "Compare reports" }).click();
  await expect(
    page.getByRole("heading", { name: "Software Developer" }),
  ).toHaveCount(2);
  await expect(page.getByText("Enjoyment: 5/5")).toBeVisible();
  await expect(page.getByText("Confidence: 3/5")).toBeVisible();
  await expect(page.getByText("Confidence: Skipped")).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Second report" }),
  ).toContainText("2. Software Developer");
  await expect(page.getByRole("heading", { name: /· 2\/2/ })).toHaveCount(6);
  await page.screenshot({
    path: testInfo.outputPath("comparison.png"),
    fullPage: true,
  });
  await page.setViewportSize({ width: 320, height: 740 });
  await expect(
    page.getByRole("heading", { name: "Staging hold" }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  const history = page.getByRole("region", { name: "Career history" });
  await expect(history.getByRole("link")).toHaveCount(2);
  // Add a pre-reflection snapshot to this isolated browser profile.
  const legacyId = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("dayone");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const id = crypto.randomUUID();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("reports", "readwrite");
      const store = tx.objectStore("reports");
      const request = store.getAll();
      request.onsuccess = () => {
        const legacy = request.result[0];
        delete legacy.reflection;
        store.add({ ...legacy, runId: id }, id);
      };
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
    });
    db.close();
    return id;
  });
  await page.reload();
  await expect(history.getByRole("link")).toHaveCount(3);
  await page.getByLabel("First report").selectOption(legacyId);
  await expect(
    page.getByRole("article").first().getByText("Enjoyment: Skipped"),
  ).toBeVisible();
  await history.locator(`a[href="/report/${legacyId}"]`).click();
  await expect(page.getByLabel("Enjoyment")).toHaveValue("");
  await expect(page.getByRole("heading", { name: /· 2\/2/ })).toHaveCount(3);
});

test("an unreadable save can be restarted without losing another slot", async ({
  page,
}) => {
  await page.goto("/work/developer-demo");
  await page.getByRole("button", { name: "Start workday" }).click();
  await page.getByRole("button", { name: "Open assignment" }).click();
  await expect(
    page.getByRole("heading", { name: "Review the shipping rule" }),
  ).toBeVisible();
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("dayone");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("active", "readwrite");
      tx.objectStore("active").put({ saveVersion: 999 }, "developer");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  });
  await page.goto("/work/developer");
  await expect(page.getByText(/saved workday is unreadable/)).toBeVisible();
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

test("storage failure keeps the current workday playable with a warning", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "indexedDB", { value: undefined });
  });
  await page.goto("/work/developer");
  await expect(page.getByText(/Work in this tab may be lost/)).toBeVisible();
  await page.getByRole("button", { name: "Start workday" }).click();
  await page.getByRole("button", { name: "Open assignment" }).click();
  await expect(
    page.getByRole("heading", { name: "Review the shipping rule" }),
  ).toBeVisible();
  await expect(page.getByText(/Work in this tab may be lost/)).toBeVisible();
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
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "Resume Developer workday" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Resume guided Developer demo" }),
  ).toBeVisible();
});
