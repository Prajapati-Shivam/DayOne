import { expect, test, type Page } from "@playwright/test";

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const heading = (page: Page, name: string) =>
  page.getByRole("heading", { name, exact: true });
async function openReview(page: Page) {
  await page.goto("/work/developer");
  await button(page, "Start workday").press("Enter");
  await button(page, "Open assignment").press("Enter");
  await expect(heading(page, "Review the shipping rule")).toBeFocused();
}

test("the hub offers six named workdays and honors reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hub = page.getByRole("region", { name: "Available workdays" });
  await expect(hub.getByRole("article")).toHaveCount(6);
  for (const role of [
    "Software Developer",
    "Product Manager",
    "Data Analyst",
    "Digital Marketer",
    "UI/UX Designer",
    "Architect",
  ]) {
    const card = hub.getByRole("article").filter({ has: heading(page, role) });
    await expect(card).toContainText("About 15 minutes");
    await expect(card.getByRole("link").first()).toHaveAttribute(
      "href",
      /^\/work\//,
    );
  }
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
  ).toBe("auto");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "DayOne home" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Explore how it works" }),
  ).toBeFocused();
});

test("a stale tab reloads the accepted step and cannot overwrite the newer repair", async ({
  page,
  context,
}) => {
  await openReview(page);
  const stale = await context.newPage();
  await stale.goto("/work/developer");
  await expect(heading(stale, "Review the shipping rule")).toBeVisible();
  await page
    .getByRole("combobox", { name: "Line to flag" })
    .selectOption("comparison");
  await button(page, "Submit work").click();
  await expect(
    heading(page, "Wire and test the checkout message"),
  ).toBeVisible();
  await stale
    .getByRole("combobox", { name: "Line to flag" })
    .selectOption("parameter");
  await stale
    .getByRole("combobox", { name: "Proposed repair" })
    .selectOption("alwaysFree");
  await button(stale, "Submit work").click();
  await expect(stale.getByRole("main").getByRole("alert")).toContainText(
    "Another tab changed this workday",
  );
  await expect(stale.getByText("4999¢ preview: No message")).toBeVisible();
  await expect(
    stale.getByText("5000¢ preview: Free-shipping message visible"),
  ).toBeVisible();
  await stale.reload();
  await expect(stale.getByText("1 of 4 steps complete")).toBeVisible();
  await stale.getByText("Submitted work", { exact: true }).click();
  await expect(
    stale.getByText("subtotalCents >= 5000", { exact: true }),
  ).toBeVisible();
});

test("a weaker Developer answer produces actionable feedback and survives a direct report reload", async ({
  page,
}) => {
  await openReview(page);
  await page.getByRole("combobox", { name: "Line to flag" }).press("End");
  await page.getByRole("combobox", { name: "Proposed repair" }).press("Home");
  await button(page, "Submit work").press("Enter");
  await page
    .getByRole("combobox", { name: "Expected shipping for 4999 cents" })
    .press("End");
  await page
    .getByRole("combobox", { name: "Expected shipping for 5000 cents" })
    .press("ArrowDown");
  await button(page, "Submit work").press("Enter");
  await page.getByRole("combobox", { name: "Release scope" }).press("End");
  await page.getByRole("combobox", { name: "Safeguard" }).press("Home");
  await page.keyboard.press("ArrowDown");
  await page.getByRole("combobox", { name: "Follow-up owner" }).press("Home");
  await button(page, "Submit release decision").press("Enter");
  await button(page, "Acknowledge handoff").press("Enter");
  await expect(
    heading(page, "Diagnose the boundary defect · 1/2"),
  ).toBeVisible();
  await expect(
    page.getByText(/Include the cutoff without granting free shipping/),
  ).toBeVisible();
  await page.goto("/");
  await page.getByRole("link", { name: "Latest Developer report" }).click();
  await expect(page).toHaveURL(/\/report\/[a-f0-9-]+$/);
  await expect(heading(page, "Workday report")).toBeVisible();
  await page.reload();
  await expect(
    heading(page, "Diagnose the boundary defect · 1/2"),
  ).toBeVisible();
  await expect(
    page.getByText(/This describes your work in this simulation/),
  ).toBeVisible();
});

test("normal-size landing page instructions meet the WCAG AA contrast threshold", async ({
  page,
}, info) => {
  await page.goto("/");
  const instructions = page
    .getByRole("article")
    .filter({ has: heading(page, "Try the work") })
    .getByRole("paragraph");
  await expect(instructions).toBeVisible();
  const result = await instructions.evaluate((element) => {
    const text = getComputedStyle(element);
    const background = getComputedStyle(element.parentElement!).backgroundColor;
    function luminance(rgb: string) {
      const channels = rgb
        .match(/\d+/g)!
        .map((channel) => Number(channel) / 255);
      const [r, g, b] = channels.map((value) =>
        value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
      );
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    const a = luminance(text.color);
    const b = luminance(background);
    return {
      foreground: text.color,
      background,
      size: text.fontSize,
      ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
    };
  });
  console.log("Instruction contrast", JSON.stringify(result));
  await instructions.screenshot({
    path: info.outputPath("instruction-contrast.png"),
  });
  expect(
    result.ratio,
    "Normal text needs at least 4.5:1 contrast",
  ).toBeGreaterThanOrEqual(4.5);
});
