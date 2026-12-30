"use client";

import { Spoiler } from "@/components/ui/spoiler";

export default function SpoilerDemo() {
  return (
    <p className="max-w-72 text-center text-base/7">
      The lighthouse keeper was <Spoiler label="Reveal who the keeper was">the captain&apos;s sister</Spoiler> all along.
    </p>
  );
}
