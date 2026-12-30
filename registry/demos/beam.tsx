"use client";

import { DatabaseIcon, MailIcon, ShoppingBagIcon, StoreIcon } from "lucide-react";
import { useRef } from "react";
import { Beam } from "@/components/ui/beam";

const node = "relative z-1 grid size-12 place-items-center rounded-2xl border border-border bg-card text-muted-foreground shadow-md [&_svg]:size-5";

export default function BeamDemo() {
  const box = useRef<HTMLDivElement>(null);
  const shop = useRef<HTMLDivElement>(null);
  const store = useRef<HTMLDivElement>(null);
  const mail = useRef<HTMLDivElement>(null);
  const hub = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} role="img" aria-label="Orders from the shop, the store and email arrive in one ledger" className="relative flex h-60 w-full max-w-sm items-center justify-between px-4">
      <Beam container={box} from={shop} to={hub} curve={44} />
      <Beam container={box} from={store} to={hub} delay={0.8} />
      <Beam container={box} from={mail} to={hub} curve={-44} delay={1.6} />
      <div className="flex flex-col gap-6">
        <div ref={shop} className={node}><ShoppingBagIcon /></div>
        <div ref={store} className={node}><StoreIcon /></div>
        <div ref={mail} className={node}><MailIcon /></div>
      </div>
      <div ref={hub} className={`${node} size-16! text-foreground! [&_svg]:size-6!`}><DatabaseIcon /></div>
    </div>
  );
}
