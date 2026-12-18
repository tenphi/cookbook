// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { initializeExamples } from "./example.js";

afterEach(() => document.body.replaceChildren());

const example = (title: string) => `
<figure data-element="Example" aria-label="${title}">
  <div data-element="Widths" data-example-widths hidden>
    <output data-example-width></output>
    <button type="button" aria-pressed="false" data-example-preset="390">390 px</button>
    <button type="button" aria-pressed="false" data-example-preset="768">768 px</button>
    <button type="button" aria-pressed="true" data-example-preset="full">Full width</button>
  </div>
  <button type="button" data-example-reset hidden>Reset preview</button>
  <div data-example-viewport>
    <iframe title="${title}" sandbox="allow-forms" srcdoc="<p>${title}</p>"></iframe>
    <div data-example-handle aria-hidden="true" hidden></div>
  </div>
</figure>`;

function mount() {
  document.body.innerHTML = example("First") + example("Second");
  const parts = (title: string) => {
    const root = document.querySelector<HTMLElement>(
      `[aria-label="${title}"]`,
    )!;
    return {
      root,
      viewport: root.querySelector<HTMLElement>("[data-example-viewport]")!,
      frame: root.querySelector("iframe")!,
      preset: (width: string) =>
        root.querySelector<HTMLButtonElement>(
          `[data-example-preset="${width}"]`,
        )!,
      reset: root.querySelector<HTMLButtonElement>("[data-example-reset]")!,
    };
  };
  return { first: parts("First"), second: parts("Second") };
}

const pressed = (root: HTMLElement) =>
  [...root.querySelectorAll("[aria-pressed=true]")].map(
    (button) => (button as HTMLElement).dataset.examplePreset,
  );

describe("examples", () => {
  it("shows the controls only once the script runs", () => {
    const { first } = mount();
    expect(first.root.querySelector("[data-example-widths]")).toHaveProperty(
      "hidden",
      true,
    );
    initializeExamples();
    for (const selector of [
      "[data-example-widths]",
      "[data-example-handle]",
      "[data-example-reset]",
    ])
      expect(first.root.querySelector(selector)).toHaveProperty(
        "hidden",
        false,
      );
  });

  it("resizes only its own preview and marks the chosen width", () => {
    const { first, second } = mount();
    initializeExamples();
    first.preset("390").click();
    expect(first.viewport.style.inlineSize).toBe("390px");
    expect(pressed(first.root)).toEqual(["390"]);
    expect(second.viewport.style.inlineSize).toBe("");
    expect(pressed(second.root)).toEqual(["full"]);
    first.preset("full").click();
    expect(first.viewport.style.inlineSize).toBe("");
    expect(pressed(first.root)).toEqual(["full"]);
  });

  it("reloads its own frame and restores the full width on reset", () => {
    const { first, second } = mount();
    initializeExamples();
    first.preset("768").click();
    second.preset("390").click();
    const reload = vi.spyOn(first.frame, "setAttribute");
    const untouched = vi.spyOn(second.frame, "setAttribute");
    first.reset.click();
    expect(reload).toHaveBeenCalledExactlyOnceWith("srcdoc", "<p>First</p>");
    expect(untouched).not.toHaveBeenCalled();
    expect(first.viewport.style.inlineSize).toBe("");
    expect(pressed(first.root)).toEqual(["full"]);
    expect(second.viewport.style.inlineSize).toBe("390px");
  });

  it("enhances each example once across page loads", () => {
    const { first } = mount();
    initializeExamples();
    initializeExamples();
    const reload = vi.spyOn(first.frame, "setAttribute");
    first.reset.click();
    expect(reload).toHaveBeenCalledOnce();
  });
});
