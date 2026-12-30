"use client";

import { Webhooks } from "@/components/blocks/webhooks";

const wait = () => new Promise((done) => setTimeout(done, 600));
let made = 0;

export default function WebhooksDemo() {
  return (
    <Webhooks
      onCreate={async () => {
        await wait();
        made += 1;
        return { signingSecret: `whsec_sample_${made}` };
      }}
      onTest={async () => {
        await wait();
        made += 1;
        return { id: `test-${made}`, event: "ping.test", status: 200, duration: "112 ms", time: "Just now" };
      }}
      onRetry={async () => {
        await wait();
        made += 1;
        return { id: `retry-${made}`, event: "dispute.opened", status: 200, duration: "184 ms", time: "Just now" };
      }}
      onRemove={async () => void (await wait())}
    />
  );
}
