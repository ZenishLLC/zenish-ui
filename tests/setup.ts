import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(cleanup);

class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
Object.assign(globalThis, { ResizeObserver: Observer, IntersectionObserver: Observer });
Object.assign(window, {
  matchMedia: (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }),
});
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.getAnimations ??= () => [];

// jsdom blobs cannot back object URLs here. The browser checks cover real playback.
URL.createObjectURL = () => "blob:test";
URL.revokeObjectURL = () => {};
