"use client";

import { SecuritySessions } from "@/components/blocks/security-sessions";

export default function SecuritySessionsDemo() {
  return (
    <SecuritySessions
      onSignOut={() => new Promise((done) => setTimeout(done, 600))}
      facts={[
        { label: "Passkeys", value: "2" },
        { label: "Two-factor sign-in", value: "On" },
      ]}
    />
  );
}
