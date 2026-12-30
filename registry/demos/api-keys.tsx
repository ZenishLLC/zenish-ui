"use client";

import { ApiKeys } from "@/components/blocks/api-keys";

const wait = () => new Promise((done) => setTimeout(done, 600));
let made = 0;

export default function ApiKeysDemo() {
  return (
    <ApiKeys
      onCreate={async ({ env }) => {
        await wait();
        made += 1;
        return { id: `new-${made}`, secret: `ksl_${env.toLowerCase()}_sample_${made}` };
      }}
      onRotate={async (id) => {
        await wait();
        return { secret: `ksl_sample_${id}`, expires: "Nov 15, 2027" };
      }}
      onRevoke={async () => void (await wait())}
    />
  );
}
