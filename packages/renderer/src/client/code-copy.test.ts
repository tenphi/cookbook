// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "./code-copy.js";

const writeText = vi.fn<(value: string) => Promise<void>>();
beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
});
afterEach(() => document.body.replaceChildren());

const line = (text: string, mark = "") =>
  `<span data-element="Line"${mark}>${text}</span>`;

async function copy(pre: string): Promise<string | undefined> {
  document.body.innerHTML = `<cookbook-code-block>${pre}<button type="button" data-copy-code>Copy</button></cookbook-code-block>`;
  document.querySelector<HTMLButtonElement>("[data-copy-code]")!.click();
  await vi.waitFor(() => expect(writeText).toHaveBeenCalled());
  return writeText.mock.calls[0]?.[0];
}

describe("code copy", () => {
  it("copies a block's text as shown", async () => {
    expect(
      await copy(
        `<pre><code>${line("-old();")}\n${line("+next();")}</code></pre>`,
      ),
    ).toBe("-old();\n+next();");
  });

  it("leaves out lines marked del in a block with line marks", async () => {
    expect(
      await copy(
        `<pre data-line-marks><code>${line("first();")}\n${line("old();", " data-deleted")}\n${line("next();", " data-inserted")}</code></pre>`,
      ),
    ).toBe("first();\nnext();");
  });
});
