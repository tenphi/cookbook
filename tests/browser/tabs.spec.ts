import { expect, test } from "@playwright/test";

test("authored tabs run on UniAria with the keyboard", async ({ page }) => {
  await page.goto("/manual/tabs/");
  const list = page.getByRole("tablist", { name: "Install" });
  const [npm, pnpm] = [
    list.getByRole("tab", { name: "npm", exact: true }),
    list.getByRole("tab", { name: "pnpm", exact: true }),
  ];
  await expect(list.getByRole("tab")).toHaveCount(2);
  await expect(npm).toHaveAttribute("aria-selected", "true");
  // The tab names its panel, so the panel's own heading hides.
  const first = page.getByRole("tabpanel", { name: "npm", exact: true });
  await expect(first).toContainText("npm install your-package");
  await expect(
    first.getByRole("heading", { name: "npm", exact: true }),
  ).toBeHidden();
  await expect(page.getByText("pnpm add your-package")).toBeHidden();

  await npm.focus();
  await page.keyboard.press("ArrowRight");
  await expect(pnpm).toBeFocused();
  await expect(pnpm).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("tabpanel", { name: "pnpm", exact: true }),
  ).toContainText("pnpm add your-package");
  await expect(page.getByText("npm install your-package")).toBeHidden();
});

test("authored tabs show every panel under its heading without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/manual/tabs/");
  await expect(
    page.locator('cookbook-tabs > [data-element="List"]'),
  ).toBeHidden();
  for (const [label, text] of [
    ["npm", "npm install your-package"],
    ["pnpm", "pnpm add your-package"],
  ]) {
    await expect(
      page.getByRole("heading", { name: label, exact: true }),
    ).toBeVisible();
    await expect(page.getByText(text)).toBeVisible();
  }
  await context.close();
});
