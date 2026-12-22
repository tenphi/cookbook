import type { Page } from "@playwright/test";

/**
 * Inline style properties on the page, except the ones UniAria sets at run
 * time: a popover's anchor, touch handling on buttons, and where the selected
 * tab is. Cookbook's own styles come from Tasty, so nothing else is expected.
 */
export const inlineStyles = (page: Page) =>
  page.evaluate(() => {
    const uniaria =
      /^(touch-action|anchor-name|position-anchor|--tabs-indicator-\w+)$/;
    return [...document.querySelectorAll<HTMLElement>("[style]")]
      .flatMap((element) => [...element.style])
      .filter((property) => !uniaria.test(property));
  });
