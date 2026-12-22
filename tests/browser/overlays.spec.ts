import { test, expect, type Locator, type Page } from "@playwright/test";

// Overlay behavior that must survive moving overlays to UniAria's elements.

const openOverlays = (page: Page) =>
  page.evaluate(
    () => document.querySelectorAll(":popover-open, dialog[open]").length,
  );

/** The module that registers UniAria's elements, loaded on demand. */
const uniaria = "**/_astro/elements.*.js";

const isOpen = (element: Locator) =>
  element.evaluate((node) => node.matches(":popover-open"));

async function openFromKeyboard(page: Page, trigger: Locator) {
  await trigger.focus();
  await page.keyboard.press("Enter");
}

test("header popovers return focus to their trigger after Escape", async ({
  page,
}) => {
  await page.goto("/manual/guide/");
  const tools = page.locator("[data-element=Tools]");
  for (const { trigger, panel } of [
    {
      trigger: tools.getByRole("button", { name: "Appearance", exact: true }),
      panel: tools.locator("cookbook-appearance-menu [popover]"),
    },
    {
      trigger: tools.getByRole("button", { name: "Select language: English" }),
      panel: tools.locator("cookbook-language-select [popover]"),
    },
    {
      trigger: page.getByRole("button", {
        name: "Documentation version: Current",
      }),
      panel: page.locator('[data-element="VersionSwitcher"] [popover]'),
    },
  ]) {
    await openFromKeyboard(page, trigger);
    await expect(panel).toBeVisible();
    // WebKit's Tab skips buttons and links, so move focus in directly.
    await panel.locator("input:checked, a").first().focus();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});

test("a header button shows its focus ring for keys, not for a mouse press", async ({
  page,
}) => {
  const tools = page.locator("[data-element=Tools]");
  for (const { name, menu } of [
    { name: "Appearance", menu: "cookbook-appearance-menu" },
    { name: "Select language: English", menu: "cookbook-language-select" },
  ]) {
    // A new page, where nothing has focus: browsers show the focus a script
    // moves then, and UniAria moves it for a press.
    await page.goto("/manual/guide/");
    const trigger = tools.getByRole("button", { name, exact: true });
    const panel = tools.locator(`${menu} [popover]`);
    await trigger.hover();
    // UniAria has taken the button over.
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await trigger.click();
    await expect(panel).toBeVisible();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveCSS("outline-style", "none");
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveCSS("outline-style", "solid");
  }
});

test("a press before UniAria arrives shows no focus ring once it does", async ({
  page,
}) => {
  // A tap loads UniAria itself, so on a touch screen this is every first one.
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route(uniaria, async (route) => {
    await released;
    await route.continue();
  });
  await page.goto("/manual/guide/");
  const tools = page.locator("[data-element=Tools]");
  const trigger = tools.getByRole("button", {
    name: "Appearance",
    exact: true,
  });
  await trigger.click();
  await expect(trigger).toBeFocused();
  await expect(trigger).not.toHaveAttribute("aria-expanded");

  release();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(trigger).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveCSS("outline-style", "solid");
});

test("a press held while UniAria arrives opens the menu, with no focus ring", async ({
  page,
}) => {
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route(uniaria, async (route) => {
    await released;
    await route.continue();
  });
  await page.goto("/manual/guide/");
  const tools = page.locator("[data-element=Tools]");
  const trigger = tools.getByRole("button", {
    name: "Appearance",
    exact: true,
  });
  await trigger.hover();
  await page.mouse.down();
  release();
  // UniAria has taken the button over, too late to see the press begin.
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await page.mouse.up();
  await expect(
    tools.locator("cookbook-appearance-menu [popover]"),
  ).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(trigger).toHaveCSS("outline-style", "none");
});

test.describe("narrow screens", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("More returns focus to its trigger after Escape and its close button", async ({
    page,
  }) => {
    await page.goto("/manual/");
    const trigger = page.getByRole("button", { name: "More", exact: true });
    const panel = page.locator("cookbook-header-links > [data-element=Panel]");
    const close = panel.getByRole("button", {
      name: "Close more menu",
      exact: true,
    });

    // WebKit's Tab skips buttons and links, so move focus in directly.
    await openFromKeyboard(page, trigger);
    await expect(panel).toBeVisible();
    await close.focus();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(trigger).toBeFocused();

    await openFromKeyboard(page, trigger);
    await expect(panel).toBeVisible();
    await close.focus();
    await page.keyboard.press("Enter");
    await expect(panel).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("the drawer returns focus to the menu button after its close button", async ({
    page,
  }) => {
    await page.goto("/manual/");
    const menu = page.getByRole("button", { name: /Menu/ });
    const drawer = page.locator("#cookbook__sidebar");
    await openFromKeyboard(page, menu);
    const close = drawer.getByRole("button", {
      name: "Close navigation",
      exact: true,
    });
    await expect(close).toBeFocused();
    await page.keyboard.press("Enter");
    await expect.poll(() => isOpen(drawer)).toBe(false);
    await expect(menu).toBeFocused();
  });

  test("Escape closes the drawer's language select before the drawer", async ({
    page,
  }) => {
    await page.goto("/manual/");
    const menu = page.getByRole("button", { name: /Menu/ });
    const drawer = page.locator("#cookbook__sidebar");
    await menu.click();
    // The drawer focuses its close button once open; start after that.
    await expect(
      drawer.getByRole("button", { name: "Close navigation", exact: true }),
    ).toBeFocused();
    const language = drawer.getByRole("button", {
      name: "Select language: English",
    });
    const panel = drawer.locator("cookbook-language-select [popover]");

    await openFromKeyboard(page, language);
    await expect(panel).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    expect(await isOpen(drawer)).toBe(true);
    await expect(language).toBeFocused();

    await page.keyboard.press("Escape");
    await expect.poll(() => isOpen(drawer)).toBe(false);
    await expect(menu).toBeFocused();
  });

  test("Escape closes the drawer's section switcher before the drawer", async ({
    page,
  }) => {
    await page.goto("/client-navigation/guide/");
    const menu = page.getByRole("button", { name: /Menu/ });
    const drawer = page.locator("#cookbook__sidebar");
    await menu.click();
    await expect(
      drawer.getByRole("button", { name: "Close navigation", exact: true }),
    ).toBeFocused();
    const sections = drawer.locator("[data-element=MobileNavigationTabs]");
    const trigger = sections.getByRole("button", { name: "Choose section" });
    const panel = sections.locator("[popover]");
    await trigger.click();
    await expect(panel).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    expect(await isOpen(drawer)).toBe(true);
    await expect(trigger).toBeFocused();

    await page.keyboard.press("Escape");
    await expect.poll(() => isOpen(drawer)).toBe(false);
    await expect(menu).toBeFocused();
  });

  test("search opens over the drawer and returns focus to the menu button", async ({
    page,
  }) => {
    await page.goto("/manual/");
    const menu = page.getByRole("button", { name: /Menu/ });
    const drawer = page.locator("#cookbook__sidebar");
    const dialog = page.locator("cookbook-search dialog");
    await menu.click();
    await expect(drawer).toHaveAttribute("data-open", "");

    await page.keyboard.press("Control+k");
    await expect(dialog).toBeVisible();
    await expect(
      page.getByRole("textbox", { name: "Search", exact: true }),
    ).toBeFocused();
    await expect.poll(() => isOpen(drawer)).toBe(false);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(menu).toBeFocused();
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("the drawer does not survive history navigation", async ({ page }) => {
    await page.goto("/manual/guide/");
    const menu = page.getByRole("button", { name: /Menu/ });
    await menu.click();
    await page.locator('cookbook-sidebar a[href="/manual/contents/"]').click();
    await expect(page).toHaveURL(/\/manual\/contents\/?$/);

    await menu.click();
    await expect(page.locator("#cookbook__sidebar")).toHaveAttribute(
      "data-open",
      "",
    );
    await page.goBack();
    await expect(
      page.getByRole("heading", { name: "Guide", exact: true }),
    ).toBeVisible();
    expect(await openOverlays(page)).toBe(0);
    // Search persists across pages, so nothing may leave it hidden.
    await expect(
      page.getByRole("button", { name: "Search", exact: true }),
    ).toBeVisible();
    await menu.click();
    await expect(page.locator("#cookbook__sidebar")).toBeVisible();
  });

  test("the drawer opens before UniAria arrives and stays open as it does", async ({
    page,
  }) => {
    let release = () => {};
    const released = new Promise<void>((resolve) => (release = resolve));
    await page.route(uniaria, async (route) => {
      await released;
      await route.continue();
    });
    await page.goto("/mobile-sidebar/guide/");
    const menu = page.getByRole("button", { name: /Menu/ });
    const drawer = page.locator("#cookbook__sidebar");
    const close = drawer.getByRole("button", {
      name: "Close navigation",
      exact: true,
    });
    await menu.click();
    await expect(close).toBeInViewport();
    await expect(close).toBeFocused();
    await expect(drawer).toHaveAttribute("role", "none");

    release();
    await expect(drawer).toHaveAttribute("role", "dialog");
    await expect(close).toBeInViewport();
    await expect(close).toBeFocused();
    await page.keyboard.press("Escape");
    await expect.poll(() => isOpen(drawer)).toBe(false);
    await expect(menu).toBeFocused();
  });

  for (const { name, options, block } of [
    {
      name: "without JavaScript",
      options: { javaScriptEnabled: false },
      block: false,
    },
    { name: "when UniAria fails to load", options: {}, block: true },
  ])
    test(`the drawer and the header popovers work ${name}`, async ({
      browser,
      viewport,
    }) => {
      const context = await browser.newContext({ ...options, viewport });
      const page = await context.newPage();
      if (block) await page.route(uniaria, (route) => route.abort());
      await page.goto("/mobile-sidebar/guide/");

      const drawer = page.locator("#cookbook__sidebar");
      await page.getByRole("button", { name: /Menu/ }).click();
      const close = drawer.getByRole("button", {
        name: "Close navigation",
        exact: true,
      });
      await expect(close).toBeInViewport();
      const language = drawer.getByRole("button", {
        name: "Select language: English",
      });
      const languages = drawer.locator("cookbook-language-select [popover]");
      await language.click();
      await expect(languages).toBeVisible();
      await expect(languages).toHaveCSS("opacity", "1");
      await page.keyboard.press("Escape");
      await expect(languages).toBeHidden();
      await close.click();
      await expect(drawer).toBeHidden();

      // Open as the page gets wide, it is the sidebar and dims nothing.
      await page.getByRole("button", { name: /Menu/ }).click();
      await expect(close).toBeInViewport();
      await page.setViewportSize({ width: 1440, height: 1000 });
      await expect(drawer).toBeVisible();
      await expect
        .poll(() =>
          drawer.evaluate(
            (node) => getComputedStyle(node, "::backdrop").opacity,
          ),
        )
        .toBe("0");
      await context.close();
    });

  test("More closes on navigation and opens again on the next page", async ({
    page,
  }) => {
    await page.goto("/manual/");
    const trigger = page.getByRole("button", { name: "More", exact: true });
    const panel = page.locator("cookbook-header-links > [data-element=Panel]");
    await trigger.click();
    await panel.getByRole("link", { name: "Guide", exact: true }).click();
    await expect(page).toHaveURL(/\/manual\/guide\/?$/);
    expect(await openOverlays(page)).toBe(0);
    await trigger.click();
    await expect(panel).toBeVisible();
  });
});

test("UniAria loads once a popover button is reached for", async ({ page }) => {
  let requests = 0;
  page.on("request", (request) => {
    if (/\/_astro\/elements\.[^/]+\.js$/.test(request.url())) requests += 1;
  });
  await page.goto("/manual/guide/", { waitUntil: "networkidle" });
  expect(requests).toBe(0);
  const sidebar = page.locator("#cookbook__sidebar");
  // Plain content on wide pages: a closed popover reads as an unnamed group.
  await expect(sidebar).toHaveAttribute("role", "none");
  await expect(sidebar).toBeVisible();

  await page.getByRole("button", { name: "Appearance", exact: true }).hover();
  await expect.poll(() => requests).toBe(1);
  await expect(sidebar).toHaveAttribute("data-inline", "");
  await expect(sidebar).not.toHaveAttribute("popover");
  await expect(sidebar).toBeVisible();
});

test("link popovers close on navigation and open again on the next page", async ({
  page,
}) => {
  await page.goto("/manual/guide/");
  const language = page.locator(
    "[data-element=Tools] cookbook-language-select",
  );
  await language.locator("button").click();
  await language.getByRole("link", { name: "Français" }).click();
  await expect(page).toHaveURL(/\/manual\/fr\/guide\/?$/);
  expect(await openOverlays(page)).toBe(0);
  await language.locator("button").click();
  await expect(language.locator("[popover]")).toBeVisible();
  await page.keyboard.press("Escape");

  const version = page.locator('[data-element="VersionSwitcher"]');
  await version.locator("button").click();
  await version.getByRole("link", { name: "v1" }).click();
  await expect(page).toHaveURL(/\/manual\/fr\/v1\/guide\/?$/);
  expect(await openOverlays(page)).toBe(0);
  await version.locator("button").click();
  await expect(version.locator("[popover]")).toBeVisible();
});

test("an open popover or search dialog does not survive history navigation", async ({
  page,
}) => {
  await page.goto("/manual/guide/");
  await page.locator('cookbook-sidebar a[href="/manual/contents/"]').click();
  await expect(page).toHaveURL(/\/manual\/contents\/?$/);

  const tools = page.locator("[data-element=Tools]");
  const appearance = tools.getByRole("button", {
    name: "Appearance",
    exact: true,
  });
  await appearance.click();
  await expect(
    tools.locator("cookbook-appearance-menu [popover]"),
  ).toBeVisible();
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Guide", exact: true }),
  ).toBeVisible();
  expect(await openOverlays(page)).toBe(0);
  await appearance.click();
  await expect(
    tools.locator("cookbook-appearance-menu [popover]"),
  ).toBeVisible();
  await page.keyboard.press("Escape");

  const search = page.getByRole("button", { name: "Search", exact: true });
  await search.click();
  await expect(page.locator("cookbook-search dialog")).toBeVisible();
  await page.goForward();
  await expect(
    page.getByRole("heading", { name: "Contents tracking", exact: true }),
  ).toBeVisible();
  expect(await openOverlays(page)).toBe(0);
  expect(
    await page.evaluate(() =>
      document.body.hasAttribute("data-search-modal-open"),
    ),
  ).toBe(false);
  await search.click();
  await expect(
    page.getByRole("textbox", { name: "Search", exact: true }),
  ).toBeFocused();
});
