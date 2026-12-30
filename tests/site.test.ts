import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { demoLinkScript } from "../src/lib/demo-links";

describe("demo links before React is ready", () => {
  beforeAll(() => void new Function(demoLinkScript)());
  afterEach(() => void (document.body.innerHTML = ""));

  function click(html: string) {
    document.body.innerHTML = html;
    // React stops clicks on sections it is still waking up.
    document.body.firstElementChild!.addEventListener("click", (event) => event.stopPropagation(), true);
    const event = new MouseEvent("click", { bubbles: true, cancelable: true });
    document.querySelector("a")!.dispatchEvent(event);
    return event.defaultPrevented;
  }

  it("stay on the page, even when React stops the click", () => expect(click('<div><div data-demo><a href="/pricing">Pricing</a></div></div>')).toBe(true));
  it("are left to React once it is live", () => expect(click('<div><div data-demo data-live="true"><a href="/pricing">Pricing</a></div></div>')).toBe(false));
  it("can still jump within the page", () => expect(click('<div><div data-demo><a href="#plans">Plans</a><p id="plans"></p></div></div>')).toBe(false));
  it("do not affect the site's own links", () => expect(click('<div><a href="/docs/">Docs</a></div>')).toBe(false));
});
