"use client";

import { TwoFactorSetup } from "@/components/blocks/two-factor-setup";

const codes = ["CIND-4821-KP", "CIND-9034-MN", "CIND-1762-VR", "CIND-6510-QT", "CIND-3398-LW", "CIND-8204-HB", "CIND-5419-DX", "CIND-7683-FJ"];

export default function TwoFactorSetupDemo() {
  return <TwoFactorSetup setupKey="JBSW Y3DP EHPK 3PXP" recoveryCodes={codes} onSubmit={() => new Promise((done) => setTimeout(done, 700))} />;
}
