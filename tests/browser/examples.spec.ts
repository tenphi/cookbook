import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const example = (page: Page, title: string) =>
  page.locator(`[data-element="Example"][aria-label="${title}"]`);
const viewportWidth = (page: Page, title: string) =>
  example(page, title)
    .locator("[data-example-viewport]")
    .evaluate((element) => Math.round(element.getBoundingClientRect().width));
const hitsPreview = (page: Page, x: number, y: number) =>
  page.evaluate(
    ([x, y]) => document.elementFromPoint(x!, y!) instanceof HTMLIFrameElement,
    [x, y],
  );
const frameState = (page: Page, title: string) =>
  page.frameLocator(`iframe[title="${title}"]`).locator("#state");

test("examples resize only their own preview, by button, keyboard or drag", async ({
  page,
}) => {
  await page.goto("/manual/examples/");
  const scripted = example(page, "Scripted example");
  const markup = example(page, "Markup example");
  const full = await viewportWidth(page, "Markup example");

  await scripted.getByRole("button", { name: "390 px" }).click();
  await expect.poll(() => viewportWidth(page, "Scripted example")).toBe(390);
  await expect(frameState(page, "Scripted example")).toContainText(" 390");
  await expect(scripted.locator("[data-example-width]")).toHaveText("390 px");
  await expect(
    scripted.getByRole("button", { name: "390 px" }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(await viewportWidth(page, "Markup example")).toBe(full);

  // The width buttons are the keyboard and touch alternative to dragging.
  await scripted.getByRole("button", { name: "Full width" }).focus();
  await page.keyboard.press("Enter");
  await expect
    .poll(() => viewportWidth(page, "Scripted example"))
    .toBeGreaterThan(390);

  const handle = markup.locator("[data-example-handle]");
  await handle.scrollIntoViewIfNeeded();
  const box = (await handle.boundingBox())!;
  const middle = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width / 2, middle);
  expect(await hitsPreview(page, box.x - 150, middle)).toBe(true);
  await page.mouse.down();
  // A quick first move lands on the preview, which must not take the drag. In
  // the headless shell the drag works either way, so check what it lands on.
  expect(await hitsPreview(page, box.x - 150, middle)).toBe(false);
  await page.mouse.move(box.x - 150, middle, { steps: 5 });
  await expect(markup).toHaveAttribute("data-resizing", "");
  await page.mouse.up();
  await expect(markup).not.toHaveAttribute("data-resizing");
  expect(await hitsPreview(page, box.x - 200, middle)).toBe(true);
  await expect
    .poll(() => viewportWidth(page, "Markup example"))
    .toBeLessThan(full - 100);
  await expect(markup.locator("[aria-pressed=true]")).toHaveCount(0);
  // Never narrower than the minimum.
  await page.mouse.move(box.x - 150, middle);
  await page.mouse.down();
  await page.mouse.move(box.x - 2000, middle, { steps: 5 });
  await page.mouse.up();
  expect(await viewportWidth(page, "Markup example")).toBe(240);
});

test("an example's controls are one toolbar, one Tab stop", async ({
  page,
}) => {
  await page.goto("/manual/examples/");
  const toolbar = example(page, "Scripted example").getByRole("toolbar", {
    name: "Scripted example",
  });
  const narrow = toolbar.getByRole("button", { name: "390 px" });
  const tablet = toolbar.getByRole("button", { name: "768 px" });
  const playground = toolbar.getByRole("link", { name: "Open in Playground" });
  await narrow.focus();
  await page.keyboard.press("ArrowRight");
  await expect(tablet).toBeFocused();
  await page.keyboard.press("End");
  await expect(playground).toBeFocused();
  await page.keyboard.press("Home");
  await expect(narrow).toBeFocused();

  // Tab leaves the toolbar from either end, and comes back to the control
  // focused last.
  const inside = () =>
    toolbar.evaluate((element) => element.contains(document.activeElement));
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Tab");
  expect(await inside()).toBe(false);
  await tablet.focus();
  await page.keyboard.press("Shift+Tab");
  expect(await inside()).toBe(false);
  await page.keyboard.press("Tab");
  await expect(tablet).toBeFocused();
});

test("reset reloads only its own preview at full width", async ({ page }) => {
  await page.goto("/manual/examples/");
  const scripted = example(page, "Scripted example");
  const frame = page.frameLocator('iframe[title="Scripted example"]');
  await scripted.getByRole("button", { name: "768 px" }).click();
  await frame.locator("#target").click();
  await expect(frame.locator("body")).toHaveAttribute("data-marked", "");
  await example(page, "Markup example")
    .getByRole("button", { name: "390 px" })
    .click();

  await scripted.getByRole("button", { name: "Reset preview" }).click();
  await expect(frame.locator("body")).not.toHaveAttribute("data-marked");
  await expect(
    scripted.getByRole("button", { name: "Full width" }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(await viewportWidth(page, "Markup example")).toBe(390);
  // Reloaded frames still fit their content and follow the appearance.
  await expect(frameState(page, "Scripted example")).toContainText(
    "light normal",
  );
  await expect
    .poll(() =>
      scripted
        .locator("iframe")
        .evaluate((element) => element.getBoundingClientRect().height),
    )
    .toBe(160);
});

test("examples follow the reader's appearance, including changes after load", async ({
  page,
}) => {
  await page.goto("/manual/examples/");
  const markupFrame = page.frameLocator('iframe[title="Markup example"]');
  await expect(frameState(page, "Scripted example")).toContainText(
    "light normal",
  );
  await expect(markupFrame.locator("html")).toHaveAttribute(
    "data-theme",
    "light",
  );

  await page.emulateMedia({ colorScheme: "dark", contrast: "more" });
  await page.evaluate(() => {
    document.documentElement.dataset.theme = "dark";
    document.documentElement.dataset.contrast = "more";
  });
  await expect(frameState(page, "Scripted example")).toContainText("dark more");
  await expect(markupFrame.locator("html")).toHaveAttribute(
    "data-theme",
    "dark",
  );
  await expect(markupFrame.locator("html")).toHaveAttribute(
    "data-contrast",
    "more",
  );
  // Each frame keeps its sandbox.
  await expect(
    page.locator('iframe[title="Scripted example"]'),
  ).toHaveAttribute("sandbox", "allow-forms allow-scripts");
  await expect(page.locator('iframe[title="Markup example"]')).toHaveAttribute(
    "sandbox",
    "allow-forms",
  );
});

test("source tabs copy the open tab and keep the preview's state", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/manual/examples/");
  const scripted = example(page, "Scripted example");
  const frame = page.frameLocator('iframe[title="Scripted example"]');
  await frame.locator("#target").click();
  const tabs = scripted.locator('[data-element="CodeTabs"]');
  await tabs.getByRole("tab", { name: "Behavior" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    tabs.getByRole("tab", { name: "Generated CSS" }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(tabs.getByRole("tabpanel")).toContainText("background: blue");
  await tabs.getByRole("button", { name: "Copy code" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "button:hover {\n  background: blue;\n}",
  );
  await expect(tabs.getByRole("button", { name: "Code copied" })).toBeVisible();
  // Inspecting a source leaves the preview as the reader left it.
  await expect(frame.locator("body")).toHaveAttribute("data-marked", "");
  // One copy control for the group; the blocks keep none of their own.
  await expect(tabs.locator("[data-copy-code]")).toHaveCount(0);
});

test("examples stack on narrow pages and sit side by side on wide ones", async ({
  page,
}) => {
  await page.goto("/manual/examples/");
  const markup = example(page, "Markup example");
  const demo = markup.locator('[data-element="Demo"]');
  const sources = markup.locator('[data-element="CodeTabs"]');
  const [wideDemo, wideSources] = [
    (await demo.boundingBox())!,
    (await sources.boundingBox())!,
  ];
  expect(wideSources.y).toBe(wideDemo.y);
  expect(wideSources.x).toBeGreaterThan(wideDemo.x + wideDemo.width);

  await page.setViewportSize({ width: 390, height: 844 });
  const [narrowDemo, narrowSources] = [
    (await demo.boundingBox())!,
    (await sources.boundingBox())!,
  ];
  expect(narrowSources.y).toBeGreaterThan(narrowDemo.y + narrowDemo.height);
  // Long code scrolls inside its panel instead of widening the page.
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

for (const colorScheme of ["light", "dark"] as const)
  test(`examples and code groups pass axe in ${colorScheme}`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    // Examples with every control, and a code group on the start page.
    for (const path of ["/manual/examples/", "/manual/"]) {
      await page.goto(path);
      await expect(page.locator("cookbook-tabs [role=tab]")).not.toHaveCount(0);
      // The sandboxed preview documents are the author's, not Cookbook's UI.
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .exclude('iframe[data-element="Frame"]')
        .analyze();
      expect(results.violations, path).toEqual([]);
    }
  });

test("examples stay readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/manual/examples/");
  const scripted = example(page, "Scripted example");
  await expect(
    page.frameLocator('iframe[title="Markup example"]').locator(".note"),
  ).toHaveText("Narrow me");
  for (const name of ["390 px", "Reset preview", "Copy code"])
    await expect(scripted.getByRole("button", { name })).toBeHidden();
  // Every source shows, named, and the outcome and link stay as written.
  for (const label of ["Behavior", "Generated CSS"])
    await expect(
      scripted.locator('[data-element="Panel"]', { hasText: label }),
    ).toBeVisible();
  await expect(scripted.getByText("The button marks the frame")).toBeVisible();
  await expect(
    scripted.getByRole("link", { name: "Open in Playground" }),
  ).toHaveAttribute("href", "/manual/playground/?example=hover#preview");
  await context.close();
});

test("examples work after client-side navigation", async ({ page }) => {
  await page.goto("/manual/guide/");
  await page.evaluate(() =>
    Object.assign(window, { originalDocument: document }),
  );
  for (let visit = 0; visit < 2; visit++) {
    await page
      .locator('cookbook-sidebar a[href="/manual/examples/"]')
      .evaluate((link: HTMLAnchorElement) => link.click());
    await expect(page).toHaveURL(/\/manual\/examples\/?$/);
    const scripted = example(page, "Scripted example");
    await scripted.getByRole("button", { name: "390 px" }).click();
    await expect.poll(() => viewportWidth(page, "Scripted example")).toBe(390);
    await expect(
      scripted.getByRole("button", { name: "Copy code" }),
    ).toBeVisible();
    await page
      .locator('cookbook-sidebar a[href="/manual/guide/"]')
      .evaluate((link: HTMLAnchorElement) => link.click());
    await expect(page).toHaveURL(/\/manual\/guide\/?$/);
  }
  expect(
    await page.evaluate(() => (window as any).originalDocument === document),
  ).toBe(true);
});
