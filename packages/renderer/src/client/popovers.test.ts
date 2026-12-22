// @vitest-environment happy-dom
import { expect, it, vi } from "vitest";

const load = vi.hoisted(() => vi.fn());
vi.mock("./elements.js", () => {
  load();
  return {};
});

it("loads UniAria once a popover button is reached for, and not before", async () => {
  await import("./popovers.js");
  document.body.innerHTML = `
    <button id="plain">Plain</button>
    <button id="opener" popovertarget="panel"><span>Open</span></button>
    <div id="panel" popover="auto"></div>`;
  const reach = (selector: string, type: string) =>
    document
      .querySelector(selector)!
      .dispatchEvent(new Event(type, { bubbles: true }));

  for (const type of ["pointerover", "focusin", "click"]) reach("#plain", type);
  await new Promise((resolve) => setTimeout(resolve));
  expect(load).not.toHaveBeenCalled();

  // The pointer lands on what the button holds, not on the button.
  reach("#opener span", "pointerover");
  await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(1));
});
