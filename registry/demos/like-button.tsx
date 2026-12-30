"use client";

import { LikeButton } from "@/components/ui/like-button";

export default function LikeButtonDemo() {
  return (
    <div className="flex items-center gap-2">
      <LikeButton count={1298} />
      <LikeButton count={41} defaultValue />
    </div>
  );
}
