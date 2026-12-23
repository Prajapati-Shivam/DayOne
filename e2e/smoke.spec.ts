import { expect, test } from "@playwright/test";

test("production server renders the DayOne foundation page", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: /try the work before you choose the path/i,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /find your first day/i }),
  ).toHaveAttribute("href", "#professions");
  await page.screenshot({
    path: testInfo.outputPath("landing.png"),
    fullPage: true,
  });
});
