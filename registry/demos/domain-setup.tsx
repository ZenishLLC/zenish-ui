"use client";

import { DomainSetup } from "@/components/blocks/domain-setup";

const wait = () => new Promise((done) => setTimeout(done, 700));

export default function DomainSetupDemo() {
  return (
    <DomainSetup
      onAdd={async () => void (await wait())}
      onVerify={async () => {
        await wait();
        return true;
      }}
    />
  );
}
