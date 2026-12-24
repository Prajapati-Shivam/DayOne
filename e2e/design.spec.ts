import { expect, test, type Page } from "@playwright/test";

async function select(page: Page, name: string, position: number) {
  const field = page.getByRole("combobox", { name, exact: true });
  await field.press("Home");
  const first = await field.evaluate(
    (element) => (element as HTMLSelectElement).selectedIndex,
  );
  for (let index = first; index < position; index++)
    await page.keyboard.press("ArrowDown");
  await expect(field).toHaveJSProperty("selectedIndex", position);
}

async function enter(page: Page, name: string) {
  await page.getByRole("button", { name, exact: true }).press("Enter");
}

async function start(page: Page, role: string) {
  await page.goto("/");
  await page
    .getByRole("link", { name: `Open ${role} workspace` })
    .press("Enter");
  await enter(page, "Start workday");
  await enter(page, "Open assignment");
}

async function checkWidth(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
}

for (const alternate of [false, true]) {
  const viewport = alternate
    ? { width: 1440, height: 900 }
    : { width: 320, height: 740 };
  test.describe(`Layout tools at ${viewport.width}px`, () => {
    test.use({ viewport });
    test("Designer changes the hierarchy with the keyboard", async ({
      page,
    }, info) => {
      test.setTimeout(60_000);
      await start(page, "UI/UX Designer");
      await select(page, "Observation 1 screen element", 1);
      await select(page, "Observation 1 impact", 1);
      await select(page, "Observation 2 screen element", 2);
      await select(page, "Observation 2 impact", 2);
      await enter(page, "Submit work");
      await select(page, "Top slot", 1);
      await select(page, "Middle slot", 2);
      await select(page, "Ordering rationale", 1);
      await enter(page, "Submit work");
      await expect(page.getByRole("main").getByRole("alert")).toContainText(
        "each slot",
      );
      await select(page, "Bottom slot", 3);
      await checkWidth(page);
      await enter(page, "Submit work");
      await select(page, "Action hierarchy", alternate ? 0 : 1);
      await select(page, "Secondary action", alternate ? 2 : 1);
      await select(page, "Follow-up usability test", alternate ? 1 : 2);
      await checkWidth(page);
      if (alternate)
        await page.screenshot({
          path: info.outputPath("designer-workspace.png"),
          fullPage: true,
        });
      await enter(page, "Submit revised design");
      await enter(page, "Acknowledge handoff");
      await expect(
        page.getByRole("heading", {
          name: alternate
            ? "Tracking stays primary"
            : "Support becomes primary",
        }),
      ).toBeVisible();
      await expect(page.getByRole("heading", { name: /· 2\/2/ })).toHaveCount(
        3,
      );
      await checkWidth(page);
    });
    test("Architect places zones and responds to the capacity request", async ({
      page,
    }, info) => {
      test.setTimeout(60_000);
      await start(page, "Architect");
      for (const [name, position] of Object.entries({
        "Waiting row": 2,
        "Waiting column": 2,
        "Reception row": 4,
        "Reception column": 2,
        "Storage row": 2,
        "Storage column": 2,
      })) {
        await select(page, name, position);
      }
      await enter(page, "Submit work");
      await expect(page.getByRole("main").getByRole("alert")).toContainText(
        "overlap",
      );
      await select(page, "Storage column", 5);
      await checkWidth(page);
      await enter(page, "Submit work");
      await expect(page.getByRole("figure")).toHaveCount(3);
      await select(page, "Nearer to the entrance", 1);
      await select(page, "Waiting-to-desk route", 1);
      await enter(page, "Submit work");
      await select(page, "Capacity response", alternate ? 0 : 1);
      await select(page, "Capacity trade-off", alternate ? 2 : 1);
      await checkWidth(page);
      if (!alternate)
        await page.screenshot({
          path: info.outputPath("architect-workspace.png"),
          fullPage: true,
        });
      await enter(page, "Submit capacity response");
      await enter(page, "Acknowledge handoff");
      await expect(
        page.getByRole("heading", {
          name: alternate ? "Appointment pickup proposed" : "Six waiting cells",
        }),
      ).toBeVisible();
      await expect(page.getByRole("heading", { name: /· 2\/2/ })).toHaveCount(
        3,
      );
      await checkWidth(page);
    });
  });
}
