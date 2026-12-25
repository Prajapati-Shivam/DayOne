import { expect, test } from "@playwright/test";

test("the timeline counts the briefing, resumes and resets after confirmation", async ({
  page,
}) => {
  await page.goto("/work/developer");
  const progress = page.getByRole("progressbar", { name: "Workday progress" });
  await page.getByRole("button", { name: "Start workday" }).press("Enter");
  await expect(progress).toHaveAttribute("value", "0");
  await page.getByRole("button", { name: "Open assignment" }).press("Enter");
  await expect(progress).toHaveAttribute("value", "1");
  await expect(progress).toHaveAttribute("max", "5");
  await page.reload();
  await expect(page.getByText("1 of 5 steps complete")).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Restart workday" }).press("Enter");
  await expect(progress).toHaveAttribute("value", "0");
});
