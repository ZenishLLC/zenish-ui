"use client";

import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from "react";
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
          <View />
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
