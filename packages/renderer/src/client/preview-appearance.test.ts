// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  PREVIEW_APPEARANCE_HEAD,
  PREVIEW_APPEARANCE_MESSAGE,
  followAppearance,
  previewAppearanceHead,
  resolvedAppearance,
  sendAppearance,
} from "./preview-appearance.js";

afterEach(() => {
  document.body.replaceChildren();
  delete document.documentElement.dataset.theme;
  delete document.documentElement.dataset.contrast;
});

const light = previewAppearanceHead({ theme: "light", contrast: "normal" });

function frame({
  scripted = false,
  follows = true,
  srcdoc = `${light}<p>Hi</p>`,
} = {}) {
  const element = document.createElement("iframe");
  element.setAttribute(
    "sandbox",
    scripted ? "allow-forms allow-scripts" : "allow-forms",
  );
  element.setAttribute("srcdoc", srcdoc);
  if (follows) element.dataset.appearance = "";
  const contentWindow = { postMessage: vi.fn() };
  Object.defineProperty(element, "contentWindow", { value: contentWindow });
  document.body.append(element);
  return { element, post: contentWindow.postMessage };
}

describe("preview appearance", () => {
  it("matches every head it writes", () => {
    for (const theme of ["light", "dark"] as const)
      for (const contrast of ["normal", "more"] as const)
        expect(previewAppearanceHead({ theme, contrast })).toMatch(
          PREVIEW_APPEARANCE_HEAD,
        );
  });

  it("reads the reader's choice, else the system's", () => {
    const matchMedia = vi
      .spyOn(window, "matchMedia")
      .mockImplementation(
        (query) => ({ matches: query.includes("dark") }) as MediaQueryList,
      );
    expect(resolvedAppearance()).toEqual({ theme: "dark", contrast: "normal" });
    document.documentElement.dataset.theme = "light";
    document.documentElement.dataset.contrast = "more";
    expect(resolvedAppearance()).toEqual({ theme: "light", contrast: "more" });
    matchMedia.mockRestore();
  });

  it("posts to a scripted frame alone, with the appearance only", () => {
    const { element, post } = frame({ scripted: true });
    const other = frame({ scripted: true });
    sendAppearance(element, { theme: "dark", contrast: "more" });
    expect(post).toHaveBeenCalledExactlyOnceWith(
      { type: PREVIEW_APPEARANCE_MESSAGE, theme: "dark", contrast: "more" },
      "*",
    );
    expect(other.post).not.toHaveBeenCalled();
    expect(element.getAttribute("srcdoc")).toBe(`${light}<p>Hi</p>`);
  });

  it("rewrites a scriptless frame's document only when the appearance changes", () => {
    const { element, post } = frame();
    const setAttribute = vi.spyOn(element, "setAttribute");
    sendAppearance(element, { theme: "light", contrast: "normal" });
    expect(setAttribute).not.toHaveBeenCalled();
    sendAppearance(element, { theme: "dark", contrast: "more" });
    expect(element.getAttribute("srcdoc")).toBe(
      `${previewAppearanceHead({ theme: "dark", contrast: "more" })}<p>Hi</p>`,
    );
    expect(element.sandbox.value).toBe("allow-forms");
    expect(post).not.toHaveBeenCalled();
  });

  it("leaves a document it did not start alone", () => {
    const srcdoc = '<!doctype html><meta charset="utf-8"><p>Hi</p>';
    const { element } = frame({ srcdoc });
    sendAppearance(element, { theme: "dark", contrast: "normal" });
    expect(element.getAttribute("srcdoc")).toBe(srcdoc);
  });

  it("follows the page's appearance after load, in every following frame", async () => {
    const first = frame({ scripted: true });
    const second = frame();
    const other = frame({ scripted: true, follows: false });
    followAppearance(first.element);
    followAppearance(second.element);
    expect(first.post).toHaveBeenCalledTimes(1);
    first.post.mockClear();
    document.documentElement.dataset.theme = "dark";
    // happy-dom also loads the frame, which tells it again.
    await vi.waitFor(() =>
      expect(first.post).toHaveBeenLastCalledWith(
        { type: PREVIEW_APPEARANCE_MESSAGE, theme: "dark", contrast: "normal" },
        "*",
      ),
    );
    expect(second.element.getAttribute("srcdoc")).toContain(
      'data-theme="dark"',
    );
    expect(other.post).not.toHaveBeenCalled();
    // A frame that reloads is told again.
    first.post.mockClear();
    first.element.dispatchEvent(new Event("load"));
    expect(first.post).toHaveBeenCalledWith(
      { type: PREVIEW_APPEARANCE_MESSAGE, theme: "dark", contrast: "normal" },
      "*",
    );
  });
});
