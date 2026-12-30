"use client";

import { ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/ui/magnetic";

export default function MagneticDemo() {
  return (
    <Magnetic>
      <Button size="lg" shape="pill">
        Book a tour <ArrowUpRightIcon />
      </Button>
    </Magnetic>
  );
}
