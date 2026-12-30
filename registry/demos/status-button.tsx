"use client";

import { useRef } from "react";
import { StatusButton } from "@/components/ui/status-button";

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export default function StatusButtonDemo() {
  const tries = useRef(0);
  return (
    <div className="flex items-center gap-3">
      <StatusButton action={() => wait(1400)} busyLabel="Publishing" doneLabel="Published">
        Publish
      </StatusButton>
      <StatusButton
        variant="outline"
        busyLabel="Sending"
        doneLabel="Sent"
        action={async () => {
          await wait(1100);
          // Fails the first time, to show the way back.
          if (tries.current++ % 2 === 0) throw new Error("offline");
        }}
      >
        Send invoice
      </StatusButton>
    </div>
  );
}
