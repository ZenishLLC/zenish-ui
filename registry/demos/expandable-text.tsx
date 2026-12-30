"use client";

import { Avatar } from "@/components/ui/avatar";
import { ExpandableText } from "@/components/ui/expandable-text";
import { Rating } from "@/components/ui/rating";

export default function ExpandableTextDemo() {
  return (
    <div className="w-full max-w-84">
      <div className="mb-2.5 flex items-center gap-2.5">
        <Avatar name="Ellis Lane" />
        <div>
          <p className="text-[13px] font-medium">Ellis Lane</p>
          <Rating readOnly size="sm" value={5} />
        </div>
      </div>
      <ExpandableText lines={3} className="text-sm/6">
        We stayed four nights in October. The cabin is smaller than it looks in the pictures, and better for it: one table, one stove, one very good chair. Rain on the roof all night. The owner left a map with the best mushroom spots marked in pencil, and we found every one of them. Bring slippers.
      </ExpandableText>
    </div>
  );
}
