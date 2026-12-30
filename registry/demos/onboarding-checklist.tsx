"use client";

import { OnboardingChecklist } from "@/components/blocks/onboarding-checklist";

const later = () => new Promise<void>((done) => setTimeout(done, 700));

export default function OnboardingChecklistDemo() {
  return <OnboardingChecklist onStart={later} />;
}
