import { expect, test } from "@playwright/test";

for (const width of [320, 1280]) {
  test(`career overviews and tools reflow at ${width}px`, async ({
    page,
  }, info) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const slot of [
      "developer",
      "designer",
      "analyst",
      "architect",
      "marketing",
      "product",
    ]) {
      await page.goto("/work/" + slot);
      const start = page.getByRole("button", { name: "Start workday" });
      await expect(start).toBeVisible();
      if (width === 1280) {
        const board = page.getByRole("region", {
          name: "Task board and timeline",
        });
        await expect(board.getByRole("listitem")).toHaveCount(5);
        await expect(board.getByText("Ready to start")).toBeVisible();
      }
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        slot + " introduction",
      ).toBeLessThanOrEqual(width);
      if (slot === "developer")
        await page.screenshot({
          path: info.outputPath("intro-" + width + ".png"),
          fullPage: true,
        });
      await start.press("Enter");
      await page
        .getByRole("button", { name: "Open assignment" })
        .press("Enter");
      await expect(page.getByText("1 of 5 steps complete")).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        slot + " task",
      ).toBeLessThanOrEqual(width);
      if (width === 320)
        await page.screenshot({
          path: info.outputPath(slot + "-mobile.png"),
          fullPage: true,
        });
    }
  });
}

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
