import { test, expect, type Page } from "@playwright/test";

const site = "/client-navigation";

async function belowHeader(page: Page, id: string) {
  return page.evaluate((target) => {
    const header = document.querySelector("header")!.getBoundingClientRect();
    const element = document.getElementById(target)!.getBoundingClientRect();
    return {
      clear: element.top >= header.bottom,
      visible: element.top < window.innerHeight,
    };
  }, id);
}

test("a legacy heading ID lands on its section and shows the canonical ID", async ({
  page,
}) => {
  await page.goto(`${site}/deep-links/#extending-vs-replacing-state-maps`);
  await expect(page).toHaveURL(/\/deep-links\/#change-one-state$/);
  expect(await belowHeader(page, "change-one-state")).toEqual({
    clear: true,
    visible: true,
  });
  // One table of contents entry and one copy control, both canonical.
  await expect(
    page.locator('cookbook-table-of-contents a[href="#change-one-state"]'),
  ).toHaveCount(1);
  await expect(
    page.locator("[data-element=MarkdownHeading] > [data-element=Anchor]"),
  ).toHaveAttribute("href", "#change-one-state");
  // The build rewrote the page's own link to the canonical ID.
  await expect(
    page.getByRole("link", { name: "the renamed section" }),
  ).toHaveAttribute("href", "#change-one-state");
});

test("a moved section follows its destination without a Back loop", async ({
  page,
}) => {
  await page.goto(`${site}/`);
  await page.goto(`${site}/deep-links/#old-update`);
  await expect(page).toHaveURL(/\/guide\/#update-the-site$/);
  expect(await belowHeader(page, "update-the-site")).toEqual({
    clear: true,
    visible: true,
  });
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`${site}/$`));
  await page.goForward();
  await expect(page).toHaveURL(/\/guide\/#update-the-site$/);
});

test("an old link clicked on the page follows the moved section", async ({
  page,
}) => {
  await page.goto(`${site}/deep-links/`);
  await page
    .getByRole("link", { name: "An old link this build cannot rewrite" })
    .click();
  await expect(page).toHaveURL(/\/guide\/#update-the-site$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/deep-links\/$/);
});

test("an old link on the page follows the moved section once the router loaded", async ({
  page,
}) => {
  await page.goto(`${site}/deep-links/`);
  // Load the router first, as a reader's pointer would.
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "Guide" })
    .hover();
  await page.waitForFunction(() =>
    performance
      .getEntriesByType("resource")
      .some((entry) => entry.name.includes("navigation-router")),
  );
  await page
    .getByRole("link", { name: "An old link this build cannot rewrite" })
    .click();
  await expect(page).toHaveURL(/\/guide\/#update-the-site$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/deep-links\/$/);
});

test("client navigation to a moved section follows it", async ({ page }) => {
  await page.goto(`${site}/contents/`);
  // Load the router first, as a reader's pointer would.
  await page.locator(`cookbook-sidebar a[href="${site}/guide/"]`).hover();
  await page.evaluate((href) => {
    const link = Object.assign(document.createElement("a"), {
      href,
      textContent: "Old link",
    });
    link.dataset.testOldLink = "";
    document.querySelector("[data-element=Markdown]")!.append(link);
  }, `${site}/deep-links/#old-update`);
  await page.locator("[data-test-old-link]").click();
  await expect(page).toHaveURL(/\/guide\/#update-the-site$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/contents\/$/);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("old fragments still reach a section or its new home", async ({
    page,
  }) => {
    await page.goto(`${site}/deep-links/#extending-vs-replacing-state-maps`);
    expect(
      await belowHeader(page, "extending-vs-replacing-state-maps"),
    ).toEqual({ clear: true, visible: true });

    const notice = page.locator("[data-element=MovedSection]");
    await expect(notice).toBeHidden();
    await page.goto(`${site}/deep-links/#old-update`);
    await expect(notice).toBeVisible();
    await expect(notice.getByRole("link")).toHaveAttribute(
      "href",
      `${site}/guide/#update-the-site`,
    );
    expect(await belowHeader(page, "old-update")).toEqual({
      clear: true,
      visible: true,
    });
  });
});
