// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";

// Reached for in a test, it would load UniAria.
vi.mock("./popovers.js", () => ({}));

// The module asks for the media query once, as it loads.
let isWide = false;
const media = new EventTarget();
Object.defineProperty(media, "matches", { get: () => isWide });
vi.stubGlobal("matchMedia", () => media);
await import("./navigation.js");

function resize(value: boolean) {
  isWide = value;
  media.dispatchEvent(new Event("change"));
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  isWide = false;
});

/** happy-dom has no Popover API. */
function openable(element: HTMLElement) {
  let isOpen = false;
  const matches = element.matches.bind(element);
  vi.spyOn(element, "matches").mockImplementation((selector) =>
    selector === ":popover-open" ? isOpen : matches(selector),
  );
  element.hidePopover = () => {
    isOpen = false;
  };
  return {
    open: () => {
      isOpen = true;
    },
    isOpen: () => isOpen,
  };
}

function mountDrawer() {
  document.body.innerHTML = `
    <cookbook-popover>
      <cookbook-sidebar-pane id="cookbook__sidebar" popover="auto">
        <a href="/next">Next</a>
      </cookbook-sidebar-pane>
    </cookbook-popover>`;
  const pane = document.querySelector<HTMLElement>("cookbook-sidebar-pane")!;
  return {
    host: document.querySelector("cookbook-popover")!,
    pane,
    link: pane.querySelector("a")!,
    ...openable(pane),
  };
}

const click = () =>
  new MouseEvent("click", { bubbles: true, cancelable: true });

it("makes the sidebar plain content on wide pages and a popover on narrow ones", () => {
  const { host, pane } = mountDrawer();
  expect(host.isInline).toBe(false);
  expect(pane.getAttribute("popover")).toBe("auto");
  resize(true);
  expect(host.isInline).toBe(true);
  expect(pane.hasAttribute("popover")).toBe(false);
  resize(false);
  expect(host.isInline).toBe(false);
  expect(pane.getAttribute("popover")).toBe("auto");
});

it("leaves the popover attribute alone once it is UniAria's", () => {
  const { host, pane } = mountDrawer();
  pane.setAttribute("popover", "manual");
  resize(true);
  expect(host.isInline).toBe(true);
  expect(pane.getAttribute("popover")).toBe("manual");
});

it("closes the drawer on a followed link, not on a prevented click", () => {
  const { link, open, isOpen } = mountDrawer();
  open();
  const prevented = click();
  prevented.preventDefault();
  link.dispatchEvent(prevented);
  expect(isOpen()).toBe(true);
  link.dispatchEvent(click());
  expect(isOpen()).toBe(false);
});

it("closes More on a followed link and on a resize, without a sidebar", () => {
  const links = document.createElement("cookbook-header-links");
  links.innerHTML = '<div popover="auto"><a href="/next">Next</a></div>';
  document.body.append(links);
  const panel = links.querySelector<HTMLElement>("[popover]")!;
  const { open, isOpen } = openable(panel);
  open();
  panel.querySelector("a")!.dispatchEvent(click());
  expect(isOpen()).toBe(false);
  open();
  resize(true);
  expect(isOpen()).toBe(false);
});

it("stops following the page once removed", () => {
  const { host, pane } = mountDrawer();
  pane.remove();
  resize(true);
  expect(host.isInline).toBe(false);
});
