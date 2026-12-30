"use client";

import { Card } from "@/components/ui/card";
import { ColorPicker } from "@/components/ui/color-picker";

export default function ColorPickerDemo() {
  return (
    <Card className="p-3.5">
      <ColorPicker aria-label="Label color" defaultValue="#2f7bd9" swatches={["#e5484d", "#f2a33a", "#3aa76d", "#2f7bd9", "#8a63d2", "#64748b"]} />
    </Card>
  );
}
