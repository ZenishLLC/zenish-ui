"use client";

import { OnboardingFlow } from "@/components/blocks/onboarding-flow";

const later = () => new Promise<void>((done) => setTimeout(done, 700));

export default function OnboardingFlowDemo() {
  return <OnboardingFlow onCreate={later} />;
}
