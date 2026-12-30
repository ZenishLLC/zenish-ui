"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "../lib/site";

/** A scaled, inert view of a full page. The frame loads only when it is close to view. */
export function PageThumb({ name, title }: { name: string; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const near = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setScale(node.clientWidth / 1180);
      near.disconnect();
    }, { rootMargin: "200px" });
    near.observe(node);
    const resize = new ResizeObserver(() => setScale((was) => (was ? node.clientWidth / 1180 : 0)));
    resize.observe(node);
    return () => {
      near.disconnect();
      resize.disconnect();
    };
  }, []);
  return (
    <div ref={box} className="absolute inset-3 bottom-0 overflow-hidden rounded-t-xl border border-b-0 border-border bg-background shadow-sm" inert>
      {scale ? <iframe src={asset(`/preview/${name}/`)} title={`${title} preview`} tabIndex={-1} className="h-[900px] w-[1180px] origin-top-left border-0" style={{ transform: `scale(${scale})` }} /> : null}
    </div>
  );
}

/** An inert view of a small demo with its popup already open. Kept in a frame, so popups stay inside the card. */
export function OpenThumb({ name, title }: { name: string; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "200px" });
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={box} className="absolute inset-0" inert>
      {near ? <iframe src={asset(`/preview/${name}/#open`)} title={`${title}, open`} tabIndex={-1} className="size-full border-0" /> : null}
    </div>
  );
}
