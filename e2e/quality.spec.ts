import { expect, test, type Locator, type Page } from "@playwright/test";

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

test("comparison offers a guided start and a saved workday shortcut on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/compare");
  await expect(page.getByText("0 of 2 reports ready")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Start guided demo" }),
  ).toHaveAttribute("href", "/work/developer-demo");
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    /\/icon/,
  );
  await openReview(page);
  await page.goto("/compare");
  const resume = page.getByRole("link", { name: "Resume Software Developer" });
  await expect(resume).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await resume.press("Enter");
  await expect(heading(page, "Review the shipping rule")).toBeVisible();
});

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
  await expect(stale.getByText("2 of 5 steps complete")).toBeVisible();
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
  await expect(
    page.getByText(/Retry “Diagnose the boundary defect”/),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Areas for improvement" }),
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
  const result = await measureContrast(instructions);
  console.log("Instruction contrast", JSON.stringify(result));
  await instructions.screenshot({
    path: info.outputPath("instruction-contrast.png"),
  });
  expect(
    result.ratio,
    "Normal text needs at least 4.5:1 contrast",
  ).toBeGreaterThanOrEqual(4.5);
});

async function measureContrast(target: Locator) {
  return target.evaluate((element) => {
    const text = getComputedStyle(element);
    const background =
      text.backgroundColor === "rgba(0, 0, 0, 0)"
        ? getComputedStyle(element.parentElement!).backgroundColor
        : text.backgroundColor;
    function luminance(rgb: string) {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = rgb;
      ctx.fillRect(0, 0, 1, 1);
      const channels = Array.from(
        ctx.getImageData(0, 0, 1, 1).data.slice(0, 3),
        (channel) => channel / 255,
      );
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
}

test("link buttons retain readable labels on the career hub", async ({
  page,
}, info) => {
  await page.goto("/");
  const hub = page.getByRole("region", { name: "Available workdays" });
  const buttons = hub.getByRole("link", { name: /^Open .* workspace$/ });
  await expect(buttons).toHaveCount(6);
  await hub.screenshot({ path: info.outputPath("career-hub.png") });
  for (const button of [
    page.getByRole("link", { name: "Find your first day" }),
    ...(await buttons.all()),
  ]) {
    const result = await measureContrast(button);
    console.log(
      "Button contrast",
      await button.innerText(),
      JSON.stringify(result),
    );
    expect
      .soft(result.ratio, "Primary link labels need at least 4.5:1 contrast")
      .toBeGreaterThanOrEqual(4.5);
  }
});

test("the Developer review keeps the selected field readable and keyboard accessible", async ({
  page,
}, info) => {
  await openReview(page);
  const line = page.getByRole("combobox", { name: "Line to flag" });
  await line.press("End");
  await expect(line).toHaveValue("comparison");
  await expect(line).toBeFocused();
  const result = await measureContrast(line);
  console.log("Selected field contrast", JSON.stringify(result));
  expect(result.ratio).toBeGreaterThanOrEqual(4.5);
  await page.screenshot({
    path: info.outputPath("developer-review.png"),
    fullPage: true,
  });
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("combobox", { name: "Proposed repair" }),
  ).toBeFocused();
});
