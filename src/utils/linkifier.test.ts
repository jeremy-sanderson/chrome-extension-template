import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { startLinkifier } from "./linkifier";

describe("startLinkifier", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("wraps regex matches in <a> elements", () => {
    document.body.innerHTML = "<p>See ABC-123 and XY-9 today.</p>";
    const handle = startLinkifier(/\b[A-Z]{2,}-\d+\b/g, key => `https://example.com/issues/${key}`);

    const links = document.body.querySelectorAll("a[data-linkified]");
    expect(links).toHaveLength(2);
    expect(links[0].textContent).toBe("ABC-123");
    expect((links[0] as HTMLAnchorElement).href).toBe("https://example.com/issues/ABC-123");
    expect(links[1].textContent).toBe("XY-9");

    handle.dispose();
  });

  it("skips text inside <a>, <code>, and <pre> ancestors", () => {
    document.body.innerHTML = `
      <p>plain ABC-1</p>
      <a href="#">existing ABC-2</a>
      <code>code ABC-3</code>
      <pre>pre ABC-4</pre>
    `;
    const handle = startLinkifier(/\bABC-\d+\b/g, k => `/issues/${k}`);

    const wrapped = Array.from(document.body.querySelectorAll("a[data-linkified]")).map(el => el.textContent);
    expect(wrapped).toEqual(["ABC-1"]);

    handle.dispose();
  });

  it("dispose() restores original text nodes", () => {
    document.body.innerHTML = "<p>Reset ABC-9 please.</p>";
    const handle = startLinkifier(/\bABC-\d+\b/g, k => `/issues/${k}`);
    expect(document.body.querySelector("a[data-linkified]")).toBeTruthy();

    handle.dispose();
    expect(document.body.querySelector("a[data-linkified]")).toBeNull();
    expect(document.body.textContent).toContain("Reset ABC-9 please.");
  });
});
