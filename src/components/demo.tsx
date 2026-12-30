"use client";

import { lazy, Suspense, useEffect, useRef, useState, type ComponentType, type MouseEvent } from "react";
import { demos } from "../generated/demos";

const cache = new Map<string, ComponentType>();
function load(name: string) {
  let found = cache.get(name);
  if (!found) {
    found = lazy(async () => ({ default: (await demos[name]!()).default! }));
    cache.set(name, found);
  }
  return found;
}

/** Demo links lead to pages that do not exist here, such as /pricing. They stay clickable but go nowhere. */
function stay(event: MouseEvent) {
  const link = (event.target as Element).closest?.("a[href]");
  const href = link?.getAttribute("href") ?? "";
  if (!link || (href.length > 1 && href.startsWith("#") && document.getElementById(href.slice(1)))) return;
  event.preventDefault();
}

/** Renders a demo once it nears the viewport. `eager` skips the wait. */
export function Demo({ name, eager = false }: { name: string; eager?: boolean }) {
  const marker = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(eager);
  useEffect(() => {
    if (near || !marker.current) return;
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "300px" });
    observer.observe(marker.current);
    return () => observer.disconnect();
  }, [near]);
  const View = near ? load(name) : null;
  return (
    <>
      <span ref={marker} className="absolute" aria-hidden />
      {View ? (
        <Suspense fallback={null}>
          {/* Popups render elsewhere on the page, but their clicks still reach this through React. */}
          <div data-demo className="contents" onClick={stay}>
            <View />
          </div>
          <Ready />
        </Suspense>
      ) : null}
    </>
  );
}

/** Marks the page once the demo has mounted, so the visual checks know when to look. */
function Ready() {
  return <span data-ready hidden />;
}
