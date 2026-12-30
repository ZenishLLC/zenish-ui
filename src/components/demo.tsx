"use client";

import { lazy, Suspense, useEffect, useRef, useState, type ComponentType, type MouseEvent, type ReactNode } from "react";
import { demos } from "../generated/demos";
import { openDemo } from "../lib/open-demo";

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

/** `data-live` tells the page script that React now handles clicks in here. */
function Stage({ children }: { children: ReactNode }) {
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  // Popups render elsewhere on the page, but their clicks still reach this through React.
  return (
    <div data-demo data-live={live || undefined} className="contents" onClick={stay}>
      {children}
    </div>
  );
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
          <Stage>
            <View />
          </Stage>
          <Ready name={name} />
        </Suspense>
      ) : null}
    </>
  );
}

/** Marks the page once the demo has mounted, so the visual checks know when to look. */
function Ready({ name }: { name: string }) {
  useEffect(() => {
    if (location.hash !== "#open") return;
    // A moment for the demo to take its final size, so popups land in the right place.
    const timer = setTimeout(() => openDemo(name), 120);
    return () => clearTimeout(timer);
  }, [name]);
  return <span data-ready hidden />;
}
