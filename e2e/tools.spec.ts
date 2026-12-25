import { expect, test, type Page } from "@playwright/test";

async function openTask(page: Page, slot: string) {
  await page.goto("/work/" + slot);
  await page.getByRole("button", { name: "Start workday" }).click();
  await page.getByRole("button", { name: "Open assignment" }).click();
}

test("review lines and test console track the draft", async ({ page }) => {
  await openTask(page, "developer");
  await page.getByRole("button", { name: "Flag line 2" }).press("Enter");
  await expect(page.getByLabel("Line to flag")).toHaveValue("comparison");
  await page.getByLabel("Proposed repair").selectOption("alwaysFree");
  await expect(page.getByText("+ return true;")).toBeVisible();
  await page.getByLabel("Proposed repair").selectOption("inclusive");
  await page.getByRole("button", { name: "Submit work" }).click();
  await page
    .getByLabel("Expected shipping for 4999 cents")
    .selectOption("paid");
  await expect(page.getByLabel("Regression console")).toContainText("PASS");
  await page
    .getByLabel("Show the free-shipping message")
    .selectOption("always");
  await expect(page.getByLabel("Regression console")).toContainText("FAIL");
});

test("wireframe library supports dragging and keyboard swaps", async ({
  page,
}, info) => {
  await openTask(page, "designer");
  for (const index of [1, 2]) {
    for (const label of ["screen element", "impact"]) {
      await page
        .getByLabel(`Observation ${index} ${label}`)
        .selectOption({ index });
    }
  }
  await page.getByRole("button", { name: "Submit work" }).click();
  await page
    .getByRole("button", { name: "Track parcel", exact: true })
    .dragTo(page.getByRole("button", { name: /Place in top/ }));
  await expect(page.getByRole("combobox", { name: "Top slot" })).toHaveValue(
    "tracking",
  );
  await page.getByRole("button", { name: /Place in middle/ }).press("Enter");
  await expect(page.getByRole("combobox", { name: "Middle slot" })).toHaveValue(
    "tracking",
  );
  await expect(page.getByRole("combobox", { name: "Top slot" })).toHaveValue(
    "",
  );
  await page.screenshot({
    path: info.outputPath("builder.png"),
    fullPage: true,
  });
});

test("floor cells move and rotate the selected zone", async ({ page }) => {
  await openTask(page, "architect");
  const entrance = page.getByRole("button", { name: /Row 1, column 1,/ });
  await entrance.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("button", { name: /Row 2, column 2/ }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await page
    .getByRole("button", { name: "Storage", exact: true })
    .press("Enter");
  await page.getByRole("button", { name: /Row 2, column 2/ }).press("Enter");
  await expect(
    page.getByRole("button", { name: /Row 2, column 2.*conflict/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Row 2, column 5/ }).click();
  await page.getByRole("button", { name: "Rotate Storage" }).press("Enter");
  await expect(page.getByLabel("Storage orientation")).toHaveValue("vertical");
});

test("backlog prioritizes selected scope and restores capacity", async ({
  page,
}) => {
  await openTask(page, "product");
  await page.getByRole("button", { name: "Submit work" }).press("Enter");
  await expect(page.getByRole("main").getByRole("alert")).toBeFocused();
  await page.getByLabel(/Address normalization ·/).check();
  await expect(page.getByText("In scope · Priority 1")).toBeVisible();
  await expect(page.getByText("4 points remaining.")).toBeVisible();
  await page.getByLabel(/Address validation ·/).check();
  await page.getByLabel(/Operations export ·/).check();
  await expect(page.getByText("2 points over capacity.")).toBeVisible();
  await page.getByLabel(/Operations export ·/).uncheck();
  await page.getByLabel(/Address validation ·/).uncheck();
  await page.getByLabel(/Address normalization ·/).uncheck();
  await expect(page.getByText("6 points remaining.")).toBeVisible();
});

test("sorting preserves cleaning rules and region filters", async ({
  page,
}) => {
  await openTask(page, "analyst");
  await page.getByRole("button", { name: "Delivery", exact: true }).click();
  await expect(page.getByRole("rowheader").first()).toHaveText("W5");
  await page.getByLabel("Remove duplicate delivery IDs").check();
  await expect(page.getByRole("rowheader")).toHaveCount(10);
  await page.getByLabel("Filter region").selectOption("East");
  await expect(page.getByRole("rowheader")).toHaveCount(5);
});

test("allocation sliders and selects share a single draft", async ({
  page,
}) => {
  await openTask(page, "marketing");
  const slider = page.getByRole("slider", { name: /senders/ });
  await slider.press("ArrowRight");
  const select = page.getByLabel("Local first-time senders allocation");
  await expect(select).toHaveValue("150");
  await select.selectOption("300");
  await expect(slider).toHaveValue("300");
  await expect(page.getByText("300 credits remaining.")).toBeVisible();
});
